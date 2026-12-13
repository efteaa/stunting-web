"""Additional experiment: group-aware train/validation/test split.
Do not overwrite the original notebook's results. Output is experimental, not clinical validation.
Run from backend: python scripts/train_grouped_validation.py
"""
from pathlib import Path
import json
import hashlib
import platform
import joblib
import pandas as pd
import sklearn
import imblearn
import xgboost
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.model_selection import StratifiedGroupKFold
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
from sklearn.metrics import (accuracy_score, precision_score, recall_score,
    f1_score, balanced_accuracy_score, roc_auc_score, matthews_corrcoef, confusion_matrix)
from imblearn.over_sampling import SMOTENC
from imblearn.pipeline import Pipeline as ImbPipeline
from xgboost import XGBClassifier

ROOT = Path(__file__).resolve().parents[2]
CSV = ROOT / "Stunting_Dataset.csv"
OUT = ROOT / "backend" / "experiment_output"
FEATURES = ["Gender","Age","Birth Weight","Birth Length","Body Weight","Body Length","Breastfeeding"]
CATEGORICAL = ["Gender","Breastfeeding"]
NUMERIC = [c for c in FEATURES if c not in CATEGORICAL]

def preprocessor():
    return ColumnTransformer([
        ("numeric", Pipeline([("imputer", SimpleImputer(strategy="median")),
            ("scaler", StandardScaler())]), NUMERIC),
        ("categorical", Pipeline([("imputer", SimpleImputer(strategy="most_frequent")),
            ("onehot", OneHotEncoder(handle_unknown="ignore"))]), CATEGORICAL)
    ])

def build(name, oversample, y_train):
    # Class weighting uses effective class proportions, after oversampling when enabled.
    # Random Forest/SVM balanced is computed when the classifier is fitted.
    ratio = 1.0 if oversample else float((y_train==0).sum()/(y_train==1).sum())
    models = {
        "Random Forest": RandomForestClassifier(n_estimators=300, random_state=42,
            class_weight="balanced", n_jobs=2),
        "SVM": SVC(kernel="rbf", C=1, class_weight="balanced", probability=True, random_state=42),
        "XGBoost": XGBClassifier(n_estimators=300, max_depth=4, learning_rate=.05,
            subsample=.8, colsample_bytree=.8, objective="binary:logistic",
            eval_metric="logloss", scale_pos_weight=ratio, random_state=42, n_jobs=2)
    }
    steps=[("preprocessor",preprocessor()),("classifier",models[name])]
    if oversample:
        # Only fit/resample inside the training pipeline.
        steps.insert(0,("smotenc",SMOTENC(categorical_features=[FEATURES.index(c) for c in CATEGORICAL],
            random_state=42)))
        return ImbPipeline(steps)
    return Pipeline(steps)

def metrics(model, X, y):
    pred=model.predict(X)
    prob=model.predict_proba(X)[:,list(model.classes_).index(1)]
    tn,fp,fn,tp=confusion_matrix(y,pred,labels=[0,1]).ravel()
    return {k:float(v) for k,v in dict(accuracy=accuracy_score(y,pred),
        precision_yes=precision_score(y,pred,zero_division=0),
        recall_yes=recall_score(y,pred,zero_division=0),
        f1_yes=f1_score(y,pred,zero_division=0),
        f1_macro=f1_score(y,pred,average="macro",zero_division=0),
        f1_weighted=f1_score(y,pred,average="weighted",zero_division=0),
        specificity=tn/(tn+fp), balanced_accuracy=balanced_accuracy_score(y,pred),
        roc_auc=roc_auc_score(y,prob), mcc=matthews_corrcoef(y,pred),
        tn=tn,fp=fp,fn=fn,tp=tp).items()}

def main():
    data=pd.read_csv(CSV)
    assert list(data.columns)==FEATURES+["Stunting"]
    assert not data.isna().any().any()
    X=data[FEATURES]
    y=data.Stunting.map({"No":0,"Yes":1})
    assert set(y)=={0,1}
    # Exact feature tuples, not target labels, determine the group.
    groups=pd.util.hash_pandas_object(X,index=False)
    outer=StratifiedGroupKFold(n_splits=5,shuffle=True,random_state=42)
    dev,test=next(outer.split(X,y,groups))
    inner=StratifiedGroupKFold(n_splits=4,shuffle=True,random_state=42)
    a,b=next(inner.split(X.iloc[dev],y.iloc[dev],groups.iloc[dev]))
    train,val=dev[a],dev[b]
    sets=[set(groups.iloc[i]) for i in [train,val,test]]
    assert not any(sets[i]&sets[j] for i,j in [(0,1),(0,2),(1,2)])
    summary={"source_sha256":hashlib.sha256(CSV.read_bytes()).hexdigest(),
        "versions":{"python":platform.python_version(),"sklearn":sklearn.__version__,
                    "imblearn":imblearn.__version__,"xgboost":xgboost.__version__},
        "rows":len(data),"unique_feature_groups":int(groups.nunique()),
        "identical_full_rows":int(data.duplicated().sum()),
        "split":{k:{"n":len(i),"no":int((y.iloc[i]==0).sum()),"yes":int((y.iloc[i]==1).sum()),
                    "groups":int(groups.iloc[i].nunique())} for k,i in
                 [("train",train),("validation",val),("test",test)]},
        "overlap_groups":0,"validation_results":[]}
    for name in ("Random Forest","SVM","XGBoost"):
        for smote in (False,True):
            model=build(name,smote,y.iloc[train])
            model.fit(X.iloc[train],y.iloc[train])
            score=metrics(model,X.iloc[val],y.iloc[val])
            row={"model":name,"smotenc":smote,**score}
            summary["validation_results"].append(row)
            print(json.dumps(row),flush=True)
    # Selection only on validation. Holdout is evaluated once for the winner.
    winner=max(summary["validation_results"],key=lambda r:(r["f1_yes"],r["recall_yes"],r["balanced_accuracy"]))
    final=build(winner["model"],winner["smotenc"],y.iloc[dev])
    final.fit(X.iloc[dev],y.iloc[dev])
    summary["selected_on_validation"]=winner
    summary["holdout_metrics"]=metrics(final,X.iloc[test],y.iloc[test])
    summary["limitations"]=["Single dataset; all Breastfeeding values are No",
        "Data provenance and label definition require confirmation",
        "Identical feature groups may have conflicting labels",
        "No independent clinical or longitudinal validation"]
    OUT.mkdir(parents=True,exist_ok=True)
    (OUT/"metrics.json").write_text(json.dumps(summary,indent=2))
    joblib.dump({"pipeline":final,"model_name":winner["model"],"feature_columns":FEATURES,
        "target_mapping":{0:"No",1:"Yes"},"positive_class":1,
        "selection_metric":"validation f1_yes","test_metrics":summary["holdout_metrics"],
        "notes":"Experimental dataset classification only; do not enable for clinical use",
        "versions":summary["versions"]},OUT/"stunting_model.joblib",compress=3)
    print("FINAL_EXPERIMENT_JSON="+json.dumps(summary),flush=True)

if __name__=="__main__":
    main()

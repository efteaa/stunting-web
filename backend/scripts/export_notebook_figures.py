"""Export original stored notebook output, without regenerating plots."""
import base64
import json
from pathlib import Path

root = Path(__file__).resolve().parents[2]
out = root / "backend" / "notebook_figures"
out.mkdir(exist_ok=True)
for filename, suffix in [("Stunting_Thesis_Complete.ipynb", "without_smote"),
                         ("Stunting_Thesis_Complete_SMOTE.ipynb", "with_smotenc")]:
    notebook = json.loads((root / filename).read_text())
    for i, cell in enumerate(notebook["cells"]):
        source = "".join(cell.get("source", []))
        if not any(s in source.lower() for s in ("confusion", "roc", "performance")):
            continue
        for j, output in enumerate(cell.get("outputs", [])):
            value = output.get("data", {}).get("image/png")
            if value:
                (out / f"{suffix}_{i}_{j}.png").write_bytes(base64.b64decode("".join(value)))
    print(filename, "original outputs exported")

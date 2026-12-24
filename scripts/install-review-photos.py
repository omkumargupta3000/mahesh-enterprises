"""Install source JPEGs from the private review archive; never commits them."""
import argparse,csv,json,zipfile
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument("zip");p.add_argument("--observations-tsv");args=p.parse_args()
root=Path(__file__).resolve().parents[1]; folder=root/"server/data/catalogue-review"; images=folder/"images";images.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile(args.zip) as z:
    count=0
    for item in z.infolist():
        path=Path(item.filename);name=path.name
        if name in {"reviewPacks.json","reviewSourceIndex.json","observations.json"} and item.file_size<2_000_000:
            data=z.read(item);json.loads(data);(folder/name).write_bytes(data);continue
        if path.suffix.lower() not in {".jpg",".jpeg"} or not name.startswith("ME-") or item.file_size>5_000_000:continue
        data=z.read(item)
        if not data.startswith(b"\xff\xd8"):continue
        (images/name).write_bytes(data);count+=1
    print(f"Installed {count} private source photos")
if args.observations_tsv:
    rows=list(csv.DictReader(open(args.observations_tsv,encoding="utf-8-sig"),delimiter="\t"))
    (folder/"observations.json").write_text(json.dumps(rows,ensure_ascii=False,indent=2))
    print(f"Installed {len(rows)} private observation rows")

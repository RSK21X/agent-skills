#!/usr/bin/env python3
"""Copy the dependency-light runtime into a project, never overwrite files."""
import argparse
import pathlib
import shutil
import sys

def main():
    p=argparse.ArgumentParser()
    p.add_argument("project",type=pathlib.Path,help="Existing or new project directory")
    p.add_argument("--preview",action="store_true",help="Also copy the standalone local preview HTML")
    a=p.parse_args()
    source=pathlib.Path(__file__).resolve().parent.parent/"assets"
    project=a.project.resolve()
    target=project/"model-kit"
    preview=project/"model-kit-preview.html"
    if target.exists() or (a.preview and preview.exists()):
        sys.exit("Destination already exists. Reuse or merge the existing files; never overwrite the project kit.")
    project.mkdir(parents=True,exist_ok=True)
    shutil.copytree(source/"model-kit",target)
    if a.preview: shutil.copyfile(source/"preview.html",preview)
    print(target)
    if a.preview: print(preview)
if __name__=="__main__": main()

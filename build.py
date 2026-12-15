#!/usr/bin/env python3
"""Mecmûa: src/ → site/ (tek sayfa)."""
import os,shutil
D=os.path.dirname(os.path.abspath(__file__))
rd=lambda p:open(os.path.join(D,p),encoding="utf-8").read()
out=os.path.join(D,"site");os.makedirs(out,exist_ok=True)
h=rd("src/shell.html")
h=h.replace("/*__CSS__*/",rd("src/palette.css")+"\n"+rd("src/app.css"))
h=h.replace("/*__CONFIG__*/",rd("src/firebase-config.js"))
h=h.replace("/*__JS__*/",rd("src/app.js").replace("</script","<\\/script"))
open(os.path.join(out,"index.html"),"w",encoding="utf-8").write(h)
shutil.copy(os.path.join(D,"src/icon.svg"),os.path.join(out,"icon.svg"))
open(os.path.join(out,"robots.txt"),"w").write("User-agent: *\nDisallow: /\n")
print("site/index.html",len(h))

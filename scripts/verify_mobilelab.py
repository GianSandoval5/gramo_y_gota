"""Ejercita el repositorio TypeScript sin usar la base del desarrollador."""
import os
import re
import shutil
import socket
import subprocess
import tempfile
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def main():
    binary = shutil.which(os.environ.get("MOBILELAB_BIN", "mobilelab"))
    if not binary:
        raise SystemExit("Indica MOBILELAB_BIN o instala mobilelab en PATH")
    binary = str(Path(binary).resolve())
    with tempfile.TemporaryDirectory(prefix="gotas-") as tmp:
        folder = Path(tmp)
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            port = sock.getsockname()[1]
        url = f"http://127.0.0.1:{port}"
        config = (ROOT / "mobilelab.yaml").read_text()
        config, n = re.subn(r"(?m)^  port: \d+$", f"  port: {port}", config)
        if n != 1:
            raise RuntimeError("Puerto no aislado")
        config = re.sub(r"(?m)^  host: .+$", "  host: 127.0.0.1", config)
        (folder / "mobilelab.yaml").write_text(config)
        (folder / "mobilelab/seeds").mkdir(parents=True)
        for name in ("mobilelab/data.yaml", "mobilelab/seeds/brews.json"):
            shutil.copyfile(ROOT / name, folder / name)
        subprocess.run(["node", "node_modules/typescript/bin/tsc", "-p",
                        "tool/tsconfig.json", "--outDir", str(folder / "out")],
                       check=True, cwd=ROOT)
        opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
        for phase in ("write", "read", "deleted"):
            proc = subprocess.Popen([binary, "start", "--headless"], cwd=folder,
                                    stdout=subprocess.DEVNULL)
            try:
                until = time.monotonic() + 15
                while True:
                    if proc.poll() is not None or time.monotonic() > until:
                        raise RuntimeError("MobileLab no pudo iniciar")
                    try:
                        with opener.open(url + "/api/brews", timeout=1) as res:
                            if res.status == 200:
                                break
                    except OSError:
                        time.sleep(.10)
                subprocess.run(["node", str(folder / "out/tool/integration.js"), url, phase],
                               env=dict(os.environ, NO_PROXY="127.0.0.1", no_proxy="127.0.0.1"),
                               check=True, cwd=folder, timeout=40)
                if not (folder / "mobilelab/data.db").is_file():
                    raise RuntimeError("Falta la base SQLite temporal")
            finally:
                proc.terminate()
                try:
                    proc.wait(timeout=10)
                except subprocess.TimeoutExpired:
                    proc.kill()
                    proc.wait()
        print("OK · CRUD y persistencia tras dos reinicios")


if __name__ == "__main__":
    main()

"""Exercise the generated ECS package after release metadata changes."""
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

here = Path(__file__).resolve().parent
env = dict(os.environ, NO_PROXY="127.0.0.1,localhost", no_proxy="127.0.0.1,localhost")


def run(*args, cwd=None):
    subprocess.run(list(map(str, args)), cwd=cwd, env=env, check=True)


def check(version, *args):
    env["ECS_EXPECTED_PV"] = version
    run("node", here / "header.js", *sys.argv[1:], *args)


with tempfile.TemporaryDirectory() as folder:
    temp = Path(folder)
    product = temp / "product"
    shutil.copytree(here.parent / "output/pop-ecs", product,
                    ignore=shutil.ignore_patterns("vendor", "bin", "obj", ".build", ".git"))

    cmake = product / "CMakeLists.txt"
    block = cmake.read_text().split("# Version of this SDK, scoped to this target only.")[1]
    shutil.copyfile(here / "main.cpp", product / "probe.cpp")
    cmake.write_text("""cmake_minimum_required(VERSION 3.13)
project(EcsProbe LANGUAGES CXX)
add_executable(EcsProbe src/Client.cpp probe.cpp)
target_include_directories(EcsProbe PRIVATE include)
target_compile_features(EcsProbe PRIVATE cxx_std_11)
separate_arguments(link_flags NATIVE_COMMAND "$ENV{OPENAPI_LDFLAGS}")
target_link_libraries(EcsProbe PRIVATE ${link_flags})
""" + block)
    env["CXXFLAGS"] = env["OPENAPI_CXXFLAGS"]
    run("cmake", "-S", product, "-B", temp / "build")
    for version in ("2.1.4", "2.1.5"):
        (product / "sdk-version.txt").write_text(version + "\n")
        run("cmake", "--build", temp / "build")
        check(version, temp / "build/EcsProbe")

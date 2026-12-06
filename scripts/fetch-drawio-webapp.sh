#!/usr/bin/env bash
# Fetches the parts of the draw.io webapp that the exporter tests load
# (test/browser/drawio-browser.js) into .drawio-webapp, from a tag of
# jgraph/drawio: the given one (e.g. v32.8.2), else the latest.
#
# Usage: scripts/fetch-drawio-webapp.sh [tag]
set -euo pipefail

repo_dir="$(cd "$(dirname "$0")/.." && pwd)"
dest="$repo_dir/.drawio-webapp"
tag="${1:-}"

if [ -z "$tag" ]; then
	tag="$(git ls-remote --tags --refs --sort=-v:refname https://github.com/jgraph/drawio.git 'v*' |
		head -n 1 | sed 's#.*refs/tags/##')"
fi

if [ -f "$dest/.tag" ] && [ "$(cat "$dest/.tag")" = "$tag" ]; then
	echo "draw.io webapp $tag is already in .drawio-webapp"
	exit 0
fi

rm -rf "$dest"
git -c advice.detachedHead=false clone --quiet --depth 1 --branch "$tag" \
	--filter=blob:none --sparse https://github.com/jgraph/drawio.git "$dest"
git -C "$dest" sparse-checkout set --no-cone \
	'/src/main/webapp/js/*.js' \
	'/src/main/webapp/js/jszip/' \
	'/src/main/webapp/styles/' \
	'/src/main/webapp/resources/dia.txt' \
	'/src/main/webapp/resources/dia_en.txt' \
	'/src/main/webapp/images/' \
	'/src/main/webapp/mxgraph/'
echo "$tag" > "$dest/.tag"
echo "Fetched the draw.io webapp $tag into .drawio-webapp"

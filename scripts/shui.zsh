#!/usr/bin/env zsh
# Checks out the shui release the showcase draws, into .cache/shui. The ref is
# pinned so a regenerated screenshot only changes when this line does.
set -eu
ref=v1.18.1
dir=${0:A:h}/../.cache/shui
if [[ ! -d $dir/.git ]]; then
  git -c advice.detachedHead=false clone --quiet --depth 1 --branch $ref https://github.com/kud/shui.git $dir
elif [[ "$(git -C $dir describe --tags 2>/dev/null)" != $ref ]]; then
  git -C $dir fetch --quiet --depth 1 origin tag $ref
  git -C $dir -c advice.detachedHead=false checkout --quiet $ref
fi

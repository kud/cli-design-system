#!/usr/bin/env zsh
# Crops each PNG in a directory to its content, then pads it back with the
# reference dark background, so a one-line frame isn't a mostly empty image.
#   zsh scripts/trim-shots.zsh docs/shots/patterns
emulate -L zsh
setopt err_exit
dir=${1:?usage: trim-shots.zsh <dir>}
background=$(node -p 'JSON.parse(require("fs").readFileSync("foundations/tokens.json")).color.backgrounds.dark.hex')
for png in $dir/*.png(N); do
  magick $png -fuzz 2% -trim +repage -bordercolor $background -border 24 $png
done

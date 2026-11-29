#!/usr/bin/env bash
# Genera los PNG del icono a partir de los SVG de design/ usando Chrome headless.
set -e
cd "$(dirname "$0")"
shot() { # svg out w h transparent
  local w=$3 h=$4
  printf '<html><body style="margin:0;background:transparent">%s</body></html>' "$(cat "$1")" > /tmp/_icon.html
  google-chrome --headless --no-sandbox --disable-gpu --hide-scrollbars \
    ${5:+--default-background-color=00000000} \
    --screenshot="$2" --window-size=$w,$h file:///tmp/_icon.html >/dev/null 2>&1
}
shot icon.svg ../assets/icon.png 1024 1024
shot foreground.svg ../assets/android-icon-foreground.png 1024 1024 t
shot background.svg ../assets/android-icon-background.png 1024 1024
shot mono.svg ../assets/android-icon-monochrome.png 1024 1024 t
python3 -c "from PIL import Image; i=Image.open('../assets/icon.png'); i.resize((256,256),Image.LANCZOS).save('../assets/favicon.png'); i.resize((512,512),Image.LANCZOS).save('../store/icono-512.png')"
shot feature.svg ../store/grafico-destacado-1024x500.png 1024 500

#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if [[ -d "${ROOT_DIR}/assets-src" ]]; then
  SRC_DIR="${ROOT_DIR}/assets-src"
elif [[ -d "${ROOT_DIR}/src/assets-src" ]]; then
  SRC_DIR="${ROOT_DIR}/src/assets-src"
else
  echo "ERROR: Could not find assets-src/ or src/assets-src/" >&2
  exit 1
fi

OUT_DIR="${ROOT_DIR}/src/assets/real"
mkdir -p "${OUT_DIR}"

# Prints "<width> <height>" parsed from `file` (falls back to `webpinfo` for VP8X/alpha WebP).
get_dims() {
  local img="$1"
  local info w h
  info="$(file "${img}")"
  if [[ "${info}" =~ ([0-9]+)[[:space:]]*x[[:space:]]*([0-9]+) ]]; then
    echo "${BASH_REMATCH[1]} ${BASH_REMATCH[2]}"
    return
  fi
  if command -v webpinfo >/dev/null 2>&1; then
    info="$(webpinfo "${img}")"
    w="$(echo "${info}" | awk '/Canvas size/{print $3; exit}')"
    h="$(echo "${info}" | awk '/Canvas size/{print $5; exit}')"
    if [[ -n "${w}" && -n "${h}" ]]; then
      echo "${w} ${h}"
      return
    fi
    w="$(echo "${info}" | awk '/^[[:space:]]*Width:/{print $2; exit}')"
    h="$(echo "${info}" | awk '/^[[:space:]]*Height:/{print $2; exit}')"
    if [[ -n "${w}" && -n "${h}" ]]; then
      echo "${w} ${h}"
      return
    fi
  fi
  echo "ERROR: Unable to parse dimensions for ${img}: ${info}" >&2
  exit 1
}

# Optional filter: pass output filenames as args to regenerate only specific files.
FILTER=("$@")

should_run() {
  local target="$1"
  if (( ${#FILTER[@]} == 0 )); then
    return 0
  fi
  for item in "${FILTER[@]}"; do
    if [[ "${item}" == "${target}" ]]; then
      return 0
    fi
  done
  return 1
}

# Converts one asset with optional percentage crop and quality ladder (82 -> 76 -> 70).
# Args: src_rel out_name crop_left_pct crop_right_pct crop_top_pct crop_bottom_pct max_bytes keep_alpha
convert_asset() {
  local src_rel="$1"
  local out_name="$2"
  local crop_left_pct="$3"
  local crop_right_pct="$4"
  local crop_top_pct="$5"
  local crop_bottom_pct="$6"
  local max_bytes="$7"
  local keep_alpha="$8"

  if ! should_run "${out_name}"; then
    return 0
  fi

  local src_path="${SRC_DIR}/${src_rel}"
  local out_path="${OUT_DIR}/${out_name}"

  if [[ ! -f "${src_path}" ]]; then
    echo "ERROR: Missing source file: ${src_path}" >&2
    exit 1
  fi

  local orig_w orig_h
  read -r orig_w orig_h < <(get_dims "${src_path}")

  local crop_x crop_y crop_w crop_h right_px bottom_px
  crop_x=$(( orig_w * crop_left_pct / 100 ))
  right_px=$(( orig_w * crop_right_pct / 100 ))
  crop_w=$(( orig_w - crop_x - right_px ))

  crop_y=$(( orig_h * crop_top_pct / 100 ))
  bottom_px=$(( orig_h * crop_bottom_pct / 100 ))
  crop_h=$(( orig_h - crop_y - bottom_px ))

  local args=()
  if (( crop_left_pct > 0 || crop_right_pct > 0 || crop_top_pct > 0 || crop_bottom_pct > 0 )); then
    args+=(-crop "${crop_x}" "${crop_y}" "${crop_w}" "${crop_h}")
  fi

  if (( crop_w > 1600 )); then
    args+=(-resize 1600 0)
  fi

  if [[ "${keep_alpha}" == "true" ]]; then
    args+=(-alpha_q 90)
  fi

  local final_q=82
  local size_bytes=0
  local passed="FAIL"

  for q in 82 76 70; do
    final_q="${q}"
    cwebp -quiet -q "${q}" "${args[@]}" "${src_path}" -o "${out_path}"
    size_bytes="$(wc -c < "${out_path}" | tr -d '[:space:]')"
    if (( size_bytes <= max_bytes )); then
      passed="PASS"
      break
    fi
  done

  local out_w out_h size_kb limit_kb
  read -r out_w out_h < <(get_dims "${out_path}")
  size_kb="$(awk "BEGIN { printf \"%.1f\", ${size_bytes} / 1024 }")"
  limit_kb=$(( max_bytes / 1024 ))

  printf "| %s | %sx%s | %s kB (max %s kB) | q=%s | %s |\n" \
    "${out_name}" "${out_w}" "${out_h}" "${size_kb}" "${limit_kb}" "${final_q}" "${passed}"
}

CARD_MAX_BYTES=$(( 200 * 1024 ))
PORTRAIT_MAX_BYTES=$(( 250 * 1024 ))

PORTRAIT_REL="myimage/portrait-cutout.png"
if [[ ! -f "${SRC_DIR}/${PORTRAIT_REL}" && -f "${SRC_DIR}/myimage/Shariq_pfp_without_bg.png" ]]; then
  PORTRAIT_REL="myimage/Shariq_pfp_without_bg.png"
fi

echo "Using source dir: ${SRC_DIR}"
echo "Output dir:       ${OUT_DIR}"
echo ""
echo "| Output | Dimensions | Size | Quality | Status |"
echo "| --- | --- | --- | --- | --- |"

convert_asset "skillgate/landing.png"        "skillgate-landing.webp"        0  0  0  10 "${CARD_MAX_BYTES}"     "false"
convert_asset "skillgate/dashboard.png"      "skillgate-dashboard.webp"      0  0  15 10 "${CARD_MAX_BYTES}"     "false"
convert_asset "skillgate/assessment-mcq.png" "skillgate-assessment-mcq.webp" 0  0  0  0  "${CARD_MAX_BYTES}"     "false"
convert_asset "skillgate/result.png"         "skillgate-result.webp"         25 24 0  0  "${CARD_MAX_BYTES}"     "false"
convert_asset "skillgate/roadmap.png"        "skillgate-roadmap.webp"        20 19 5  4  "${CARD_MAX_BYTES}"     "false"
convert_asset "costtrack/landing.jpeg"       "costtrack-landing.webp"        0  0  0  0  "${CARD_MAX_BYTES}"     "false"
convert_asset "costtrack/trackedproducts.jpeg" "costtrack-products.webp"     0  0  0  0  "${CARD_MAX_BYTES}"     "false"
convert_asset "costtrack/analytics.jpeg"     "costtrack-analytics.webp"      0  0  0  0  "${CARD_MAX_BYTES}"     "false"
convert_asset "costtrack/products.jpeg"      "costtrack-alerts.webp"         0  0  0  0  "${CARD_MAX_BYTES}"     "false"
convert_asset "${PORTRAIT_REL}"              "portrait.webp"                 0  0  0  0  "${PORTRAIT_MAX_BYTES}" "true"

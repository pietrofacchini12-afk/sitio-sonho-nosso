#!/bin/sh
cd "$(dirname "$0")"
{ cat src/head.html; echo '<script>'; echo '{'; for f in src/a_data.js src/b_missions.js src/c_state.js src/d_draw.js src/e_maps.js src/f_engine.js src/g_ui.js src/h_systems.js src/i_mini.js src/j_custom.js src/k_cutscene.js src/l_cuts.js src/m_main.js; do cat "$f"; echo; done; echo '}'; echo '</script>'; echo '</body></html>'; } > index.html

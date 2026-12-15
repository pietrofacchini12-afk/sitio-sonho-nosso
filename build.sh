#!/bin/sh
cd "$(dirname "$0")"
{ cat src/head.html; echo '<script>'; echo '{';
  printf 'const OBJ_IDX = '; cat assets/obj.json; echo ';';
  printf 'const CHAR_IDX = '; cat assets/chars.json; echo ';';
  for f in src/a_data.js src/b_missions.js src/c_state.js src/c2_gfx.js src/d_draw.js src/e_maps.js src/f_engine.js src/g_ui.js src/h_systems.js src/i_mini.js src/j_custom.js src/k_cutscene.js src/n_online.js src/o_lore.js src/r_nature.js src/s_travel.js src/t_people.js src/u_deco.js src/v_music.js src/w_net.js src/x_life.js src/y_farm.js src/z_duo.js src/za_v14.js src/zb_praia.js src/zc_mundo.js src/zd_cenas.js src/ze_visitas.js src/zf_fazenda.js src/zg_extra.js src/zh_junina.js src/p_tutorial.js src/q_input.js src/m_main.js; do cat "$f"; echo; done; echo '}'; echo '</script>'; echo '</body></html>'; } > index.html

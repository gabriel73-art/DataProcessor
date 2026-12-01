const fs = require('fs'), path = require('path');
const katex = require(path.join(process.argv[2], 'node_modules/katex'));
const { chromium } = require('playwright');
const css = 'file://' + path.join(process.argv[2], 'node_modules/katex/dist/katex.min.css');
const F = {
  optimizadores: String.raw`\begin{aligned}
\textbf{Momento:}\quad & v_{t+1} = \mu\, v_t + g_t, \qquad \theta_{t+1} = \theta_t - \eta\, v_{t+1} \\[4pt]
\textbf{Adagrad:}\quad & G_{t+1} = G_t + g_t^{2}, \qquad \theta_{t+1} = \theta_t - \frac{\eta}{\sqrt{G_{t+1}}+\varepsilon}\, g_t \\[4pt]
\textbf{Adam:}\quad & m_{t+1} = \beta_1 m_t + (1-\beta_1) g_t, \quad v_{t+1} = \beta_2 v_t + (1-\beta_2) g_t^{2}, \quad \theta_{t+1} = \theta_t - \eta\,\frac{\hat m_{t+1}}{\sqrt{\hat v_{t+1}}+\varepsilon}
\end{aligned}`,
  paso: String.raw`v_\infty = \frac{g}{1-\mu} \;\Longrightarrow\; \text{paso efectivo} = \frac{\eta}{1-\mu} = 10\,\eta \quad (\mu = 0.9)`,
  tasas: String.raw`\begin{aligned}
&\text{GD:} && e_{k+1} \le \Big(1-\tfrac{\mu}{L}\Big)\, e_k \\[3pt]
&\text{CG:} && e_{k+1} \approx \tfrac{\sqrt{\kappa}-1}{\sqrt{\kappa}+1}\, e_k \\[3pt]
&\text{Newton:} && e_{k+1} \le C\, e_k^{2}
\end{aligned}`,
  tpe: String.raw`x_{\text{nuevo}} = \arg\max_x \frac{\ell(x)}{g(x)}, \qquad \ell(x) = p\big(x \mid h \ge h^\dagger\big), \quad g(x) = p\big(x \mid h < h^\dagger\big)`,
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ deviceScaleFactor: 3 });
  for (const [name, tex] of Object.entries(F)) {
    const html = `<html><head><link rel="stylesheet" href="${css}"><style>body{margin:0;background:#ffffff}
      #f{display:inline-block;padding:6px 10px;color:#12324A;font-size:28px} .katex-display{display:inline-block;margin:0} .katex-display>.katex{display:inline-block}</style></head>
      <body><div id="f">${katex.renderToString(tex, { displayMode: true })}</div></body></html>`;
    const tmp = path.join(process.cwd(), `_f_${name}.html`);
    fs.writeFileSync(tmp, html);
    await p.goto('file://' + tmp, { waitUntil: 'networkidle' });
    await p.locator('#f').screenshot({ path: `f_${name}.png` });
  }
  await b.close(); console.log('ok');
})();

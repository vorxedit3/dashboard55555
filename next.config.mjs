/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true, typescript: { ignoreBuildErrors: true }, eslint: { ignoreDuringBuilds: true },
  webpack(config, { webpack, isServer }) {
    if (!isServer) {
      config.plugins.push({ apply(compiler) {
        compiler.hooks.compilation.tap('AsciiOnly', (compilation) => {
          compilation.hooks.processAssets.tap({ name: 'AsciiOnly', stage: webpack.Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_TRANSFER }, (assets) => {
            for (const n of Object.keys(assets)) {
              if (!n.endsWith('.js')) continue;
              const src = assets[n].source().toString();
              if (!/[^\x00-\x7f]/.test(src)) continue;
              const out = src.replace(/[^\x00-\x7f]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
              compilation.updateAsset(n, new webpack.sources.RawSource(out));
            }
          });
        });
      } });
    }
    return config;
  },
};
export default nextConfig;

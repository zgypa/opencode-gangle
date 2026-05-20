{
  description = "Gangle AIC — emotionally expressive AI chat frontend";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-25.05-darwin";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs = { self, nixpkgs, flake-utils }:
    flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = nixpkgs.legacyPackages.${system};
      in
      {
        devShells.default = pkgs.mkShell {
          packages = [
            pkgs.nodejs_22
            pkgs.git
          ];

          shellHook = ''
            echo ""
            echo "  Gangle AIC"
            echo "  node $(node --version)  npm $(npm --version)"
            echo ""
            echo "  1. npm install       — install frontend deps (first time only)"
            echo "  2. opencode serve    — start OpenCode backend on :4096"
            echo "  3. npm run dev       — start Gangle on :5173"
            echo ""
          '';
        };
      });
}

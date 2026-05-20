{
  description = "Gangle AIC — emotionally expressive AI chat frontend";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";

    # Always-up-to-date opencode (updated hourly, ahead of nixpkgs PR cycle)
    opencode-nix = {
      url = "github:dan-online/opencode-nix";
      inputs.nixpkgs.follows = "nixpkgs";
    };
  };

  outputs = { self, nixpkgs, flake-utils, opencode-nix }:
    flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = nixpkgs.legacyPackages.${system};
        opencode = opencode-nix.packages.${system}.opencode;
      in
      {
        devShells.default = pkgs.mkShell {
          packages = [
            pkgs.nodejs_22   # includes npm and npx
            pkgs.git
            opencode
          ];

          shellHook = ''
            echo ""
            echo "  Gangle AIC"
            echo "  node $(node --version)  npm $(npm --version)"
            echo "  opencode $(opencode --version 2>/dev/null || echo '(version unavailable)')"
            echo ""
            echo "  1. npm install          — install frontend deps (first time only)"
            echo "  2. opencode serve       — start OpenCode backend on :4096"
            echo "  3. npm run dev          — start Gangle frontend on :5173"
            echo ""
          '';
        };
      });
}

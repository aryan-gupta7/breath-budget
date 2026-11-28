# Vendored Arc assets

`foundation.css` (design tokens, light and dark themes, accent colours) and the CSS modules of the
button and badge come from the Arc registry (https://uiarc.dev, free tier). They are used unmodified.
The React wrappers live in `../ui/` and omit Arc's Motion-based animation to keep the bundle small.

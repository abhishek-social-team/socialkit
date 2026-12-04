// Ethinos logo + product name. The logo artwork is light, so it always sits
// on a black background (the sidebar, or the black badge on the sign-in page).
export function BrandLogo() {
  return (
    <span className="brand-logo">
      <img className="brand-logo__img" src="/brand/ethinos-logo.png" alt="ethinos" width={88} height={23} />
      <span className="brand-logo__product">Research Desk</span>
    </span>
  )
}

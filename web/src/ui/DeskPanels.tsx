import { RingArt } from "../art/Art";
import type { AssetInfo, ExitWindowModel } from "../data/types";
import { Cell, ExternalLink, Fact, Facts } from "./Cell";
import { addressUrl, explorerUrl, formatBps, formatDuration, shortKey } from "./format";
import "./desk.css";

type Model = ExitWindowModel | undefined;

/** `MOCKFUND MOCK · issuer GACQ…KG7N`: every asset is labelled a mock (spec section 8). */
function AssetLine({ asset }: { asset: AssetInfo & { sac: string } }) {
  return (
    <>
      {asset.code} <span className="mock">mock</span> · issuer <ExternalLink href={addressUrl(asset.issuer)}>{shortKey(asset.issuer)}</ExternalLink>
    </>
  );
}

/** Desk identity: the contract (explorer link), network, both mock assets and the desk's parameters. */
export function IdentityPanel({ model }: { model: Model }) {
  const identity = model?.identity;
  return (
    <Cell panel="identity" name="Desk identity" source={identity?.source}>
      <p className="desk__title">Reference desk</p>
      {identity === undefined ? null : (
        <>
          <p className="desk__id">
            <ExternalLink href={explorerUrl("contract", identity.data.desk)}>{identity.data.desk}</ExternalLink>
          </p>
          <Facts>
            <Fact term="Network">{identity.data.network}</Fact>
            <Fact term="Fund">
              <AssetLine asset={identity.data.fund} />
            </Fact>
            <Fact term="Dollar">
              <AssetLine asset={identity.data.dollar} />
            </Fact>
            <Fact term="Exit fee">{formatBps(identity.data.params.feeBps)}</Fact>
            <Fact term="Max NAV age">{formatDuration(identity.data.params.maxNavAge)}</Fact>
            <Fact term="Max NAV move">{formatBps(identity.data.params.maxNavChangeBps)}</Fact>
            <Fact term="Settle delay">{formatDuration(identity.data.params.maxSettleDelay)}</Fact>
          </Facts>
        </>
      )}
    </Cell>
  );
}

/** Issuer authorization: "issuer-authorized" over the ring picture (the split cell's image half), or the deauthorized warning state. */
export function AuthorizationPanel({ model }: { model: Model }) {
  const panel = model?.authorization;
  const authorized = panel?.data.authorized;
  const revoked = authorized === false;
  let state = "Checking…";
  if (authorized === true) state = "Issuer-authorized";
  if (revoked) state = "Deauthorized by issuer";
  return (
    <Cell
      panel="authorization"
      name="Issuer authorization"
      source={panel?.source}
      state={revoked ? "revoked" : undefined}
      className={revoked ? "auth auth--revoked" : "auth"}
    >
      {revoked ? null : (
        <div className="auth__art">
          <RingArt />
        </div>
      )}
      <p className="auth__state">{state}</p>
      <p className="auth__note">
        {revoked
          ? "The issuer has switched the desk off. Deauthorizing it is the kill switch: the desk takes no fund shares until it is authorized again."
          : "The fund's issuer authorizes this desk to hold fund shares, as it would any vetted holder. Deauthorizing it is the issuer's kill switch."}
      </p>
    </Cell>
  );
}

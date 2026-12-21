import type { ExitWindowModel } from "../data/types";
import { Cell, ExternalLink } from "./Cell";
import { addressUrl, explorerUrl, formatUnits, formatUtc, shortKey } from "./format";
import "./exits.css";

/** Recent exits: the last 20 `exit` events, newest first, each row labelled live or snapshot. */
export function ExitsPanel({ model }: { model: ExitWindowModel | undefined }) {
  const exits = model?.exits;
  const fund = model?.identity.data.fund.code ?? "shares";
  const dollar = model?.identity.data.dollar.code ?? "dollars";
  let body;
  if (exits === undefined) {
    body = <p className="note">Reading exit events…</p>;
  } else if (exits.data.rows.length === 0) {
    body = <p className="exits__empty">No exits recorded</p>;
  } else {
    body = (
      <table className="exits__table">
        <thead>
          <tr>
            <th scope="col">Time</th>
            <th scope="col">Seller</th>
            <th scope="col" className="num">{`Shares (${fund})`}</th>
            <th scope="col" className="num">{`Payout (${dollar})`}</th>
            <th scope="col" className="num">NAV</th>
            <th scope="col">Transaction</th>
            <th scope="col">Source</th>
          </tr>
        </thead>
        <tbody>
          {exits.data.rows.map((row) => (
            <tr key={row.txHash} data-source={row.source}>
              <td data-label="Time" className="mono">
                {formatUtc(row.closedAt)}
              </td>
              <td data-label="Seller">
                <ExternalLink href={addressUrl(row.seller)}>{shortKey(row.seller)}</ExternalLink>
              </td>
              <td data-label="Shares" className="num">
                {formatUnits(row.shares, 2)}
              </td>
              <td data-label="Payout" className="num">
                {formatUnits(row.payout, 2)}
              </td>
              <td data-label="NAV" className="num">
                {formatUnits(row.nav, 4)}
              </td>
              <td data-label="Transaction">
                <ExternalLink href={explorerUrl("tx", row.txHash)}>{shortKey(row.txHash)}</ExternalLink>
              </td>
              <td data-label="Source" className="exits__source">
                {row.source === "live" ? "Live" : "Snapshot"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  return (
    <Cell panel="exits" name="Recent exits" source={exits?.source}>
      <p className="exits__title">Last 20 exits, newest first</p>
      {body}
    </Cell>
  );
}

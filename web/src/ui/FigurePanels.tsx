import type { ExitWindowModel } from "../data/types";
import { Cell, Fact, Facts, Figure } from "./Cell";
import { formatDuration, formatUnits, formatUtc } from "./format";
import "./figures.css";

type Model = ExitWindowModel | undefined;

/** Shown in a figure's place until the first read finishes. */
const PENDING = "…";

/** NAV: price, publish time, age, and fresh or stale against the desk's max NAV age. */
export function NavPanel({ model }: { model: Model }) {
  const nav = model?.nav;
  const dollar = model?.identity.data.dollar.code;
  return (
    <Cell panel="nav" name="NAV" source={nav?.source} state={nav?.data.stale === true ? "stale" : undefined}>
      <Figure value={nav === undefined ? PENDING : formatUnits(nav.data.price, 4)} unit={dollar === undefined ? undefined : `${dollar} per share`} />
      {nav === undefined ? null : nav.data.stale ? (
        <p className="status status--warn">{`Stale · ${formatDuration(nav.data.ageSeconds)} old, past the ${formatDuration(nav.data.maxNavAge)} limit`}</p>
      ) : (
        <p className="status status--ok">{`Fresh · ${formatDuration(nav.data.ageSeconds)} old (limit ${formatDuration(nav.data.maxNavAge)})`}</p>
      )}
      {nav === undefined ? null : (
        <Facts>
          <Fact term="Published">{formatUtc(nav.data.timestamp)}</Fact>
        </Facts>
      )}
    </Cell>
  );
}

/** LP share value: total assets ÷ LP supply, "–" when the supply is 0. */
export function ShareValuePanel({ model }: { model: Model }) {
  const share = model?.shareValue;
  const dollar = model?.identity.data.dollar.code;
  let value = PENDING;
  if (share !== undefined) value = share.data.value === undefined ? "–" : formatUnits(share.data.value, 4);
  return (
    <Cell panel="share-value" name="LP share value" source={share?.source}>
      <Figure value={value} unit={dollar === undefined ? undefined : `${dollar} per LP share`} />
      <p className="note">
        {model === undefined ? "Total assets ÷ LP supply." : `Total assets ÷ LP supply (${formatUnits(model.reserves.data.lpSupply, 2)} LP shares).`}
      </p>
    </Cell>
  );
}

/** Exit capacity: floor(cash ÷ (NAV × (1 − fee))) fund shares. */
export function CapacityPanel({ model }: { model: Model }) {
  const capacity = model?.capacity;
  const fund = model?.identity.data.fund.code;
  return (
    <Cell panel="capacity" name="Exit capacity" source={capacity?.source}>
      <Figure value={capacity === undefined ? PENDING : formatUnits(capacity.data.shares, 2)} unit={fund === undefined ? undefined : `${fund} shares`} />
      <p className="note">The most fund shares the desk can buy right now: cash ÷ (NAV × (1 − fee)).</p>
    </Cell>
  );
}

/** Reserves: cash, inventory (shares and value at NAV), receivables, overdue and total assets. */
export function ReservesPanel({ model }: { model: Model }) {
  const reserves = model?.reserves;
  const dollar = model?.identity.data.dollar.code;
  const fund = model?.identity.data.fund.code;
  const amount = (value: bigint | undefined): string => (value === undefined ? PENDING : formatUnits(value, 2));
  return (
    <Cell panel="reserves" name="Reserves" source={reserves?.source}>
      <dl className="reserves__strip">
        <div className="reserves__item">
          <dt>Cash</dt>
          <dd>
            <Figure value={amount(reserves?.data.cash)} unit={dollar} />
          </dd>
        </div>
        <div className="reserves__item">
          <dt>Inventory</dt>
          <dd>
            <Figure value={amount(reserves?.data.inventory)} unit={fund} />
            <p className="note">{`${amount(reserves?.data.inventoryValue)} ${dollar ?? ""} at NAV`}</p>
          </dd>
        </div>
        <div className="reserves__item">
          <dt>Receivables</dt>
          <dd>
            <Figure value={amount(reserves?.data.receivables)} unit={dollar} />
          </dd>
        </div>
        <div className="reserves__item">
          <dt>Overdue</dt>
          <dd>
            <Figure value={amount(reserves?.data.overdue)} unit={dollar} />
          </dd>
        </div>
        <div className="reserves__item reserves__item--total">
          <dt>Total assets</dt>
          <dd>
            <Figure value={amount(reserves?.data.totalAssets)} unit={dollar} />
            <p className="note">cash + receivables + inventory at NAV</p>
          </dd>
        </div>
      </dl>
    </Cell>
  );
}

import { Fragment } from 'react';
import { tickerItems } from '@/data/site';

function TickerGroup() {
  return (
    <div className="ticker-group">
      {tickerItems.map((item) => (
        <Fragment key={item}>
          <span>{item}</span>
          <span className="ticker-dot" />
        </Fragment>
      ))}
    </div>
  );
}

export default function Ticker() {
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">
        <TickerGroup />
        <TickerGroup />
      </div>
    </div>
  );
}

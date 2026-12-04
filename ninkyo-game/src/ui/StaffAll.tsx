// "Staff all" with a confirm step (GDD v3.1 §23): Street Report and Property tab.

import { useState } from 'react';
import type { StaffAllView } from './view/ownBlockView';

export default function StaffAll({ all, onConfirm, disabled }: { all: StaffAllView; onConfirm: () => void; disabled?: boolean }) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <>
        <button className="wide" disabled={disabled || all.error !== null} onClick={() => setAsking(true)}>
          {all.label}…
        </button>
        {all.error && <p className="muted small">{all.error}</p>}
      </>
    );
  }
  return (
    <div className="staff-all-confirm">
      <p>{all.confirm}</p>
      <div className="staff-all-buttons">
        <button
          className="primary"
          onClick={() => {
            setAsking(false);
            onConfirm();
          }}
        >
          Confirm
        </button>
        <button onClick={() => setAsking(false)}>Cancel</button>
      </div>
    </div>
  );
}

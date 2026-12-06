import type { BusinessId, ZoneCode } from '../data';

export default function TownArt({ kind }: { kind: ZoneCode | BusinessId }) {
  return (
    <span className={`town-art art-${kind.toLowerCase()}`} aria-hidden="true">
      <i className="art-body" />
      <i className="art-roof" />
      <i className="art-detail" />
    </span>
  );
}

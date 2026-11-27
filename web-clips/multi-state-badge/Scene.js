function springOvershoot(t) {
  const x = Math.max(0, Math.min(1, t));
  if (x === 0 || x === 1) return x;
  return 1 - Math.exp(-7.5 * x) * Math.cos(10.5 * x);
}

export class MultiStateBadgeScene {
  constructor(refs, config) {
    this.refs = refs;
    this.config = config;
  }

  renderFrame(frame, totalFrames, fps) {
    const t = frame / fps; // 0..3.8s
    const [sIdle, sProc, sDone] = this.config.states;

    // Choreographed spring state transitions:
    // 0.00..0.70s: Idle ("Start") + pointer click press at 0.58s
    // 0.70..2.25s: Processing (spinner rotates crisply + smooth spring width expansion!)
    // 2.25..3.80s: Done (spring checkmark draw + compact pill bounce!)
    let width = sIdle.width;
    let label = sIdle.label;
    let iconMode = 'none';
    let pillScale = 1.0;
    let checkDraw = 0;

    if (t < 0.70) {
      width = sIdle.width;
      label = sIdle.label;
      iconMode = 'none';
      if (t > 0.56) {
        const press = Math.sin(((t - 0.56) / 0.14) * Math.PI);
        pillScale = 1 - 0.06 * press;
      }
    } else if (t < 2.25) {
      const k = springOvershoot((t - 0.70) / 0.42);
      width = sIdle.width + (sProc.width - sIdle.width) * k;
      label = sProc.label;
      iconMode = 'spinner';
      pillScale = 1 + 0.02 * Math.sin(Math.min(1, (t - 0.70) / 0.25) * Math.PI);
    } else {
      const k = springOvershoot((t - 2.25) / 0.42);
      width = sProc.width + (sDone.width - sProc.width) * k;
      label = sDone.label;
      iconMode = 'check';
      checkDraw = Math.max(0, Math.min(1, (t - 2.28) / 0.28));
      pillScale = 1 + 0.03 * Math.sin(Math.min(1, (t - 2.25) / 0.24) * Math.PI);
    }

    this.refs.pill.style.width = `${width.toFixed(2)}px`;
    this.refs.pill.style.transform = `translate(-50%, -50%) scale(${pillScale.toFixed(4)})`;
    this.refs.label.textContent = label;

    this.refs.spinner.style.display = iconMode === 'spinner' ? 'block' : 'none';
    this.refs.spinner.style.transform = `rotate(${(t * 420).toFixed(1)}deg)`;

    this.refs.check.style.display = iconMode === 'check' ? 'block' : 'none';
    this.refs.checkPath.style.strokeDashoffset = (24 * (1 - checkDraw)).toFixed(2);

    // Pointer cursor arrives to click, rests gently near badge center (matching badge_ref.jpg!)
    const curArrive = Math.max(0, Math.min(1, t / 0.52));
    const ce = curArrive * curArrive * (3 - 2 * curArrive);
    const cx = 540 + (482 - 540) * ce;
    const cy = 356 + (296 - 356) * ce;
    this.refs.cursor.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px)`;
  }
}

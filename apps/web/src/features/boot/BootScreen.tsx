export const BootScreen = () => (
  <div className="boot" role="status" aria-live="polite">
    <div className="boot-stage" aria-hidden="true">
      <span className="boot-coin one" />
      <span className="boot-coin two" />
      <span className="boot-coin three" />
      <div className="boot-pot" />
    </div>
    <p>Считаем кубышку</p>
  </div>
);

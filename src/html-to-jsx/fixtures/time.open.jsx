<FormControls.Time label="Start time" value="14:30" trigger={<button type="button" className="cp-select-field-header cp-select-field-header-open">
    <span className="cp-select-value">14:30</span>
  </button>} content={<div className="cp-time-picker-floating-shell cp-select-dropdown-panel cp-select-dropdown-panel-entered">
    <div className="cp-time-picker-panel-inner">
      <div className="cp-time-picker-columns">
        <ul className="cp-time-picker-column" role="listbox" aria-label="Hours">
          <li><button type="button" className="cp-time-picker-item">12</button></li>
          <li><button type="button" className="cp-time-picker-item">13</button></li>
          <li><button type="button" className="cp-time-picker-item cp-time-picker-item-active">14</button></li>
          <li><button type="button" className="cp-time-picker-item">15</button></li>
          <li><button type="button" className="cp-time-picker-item">16</button></li>
        </ul>
        <ul className="cp-time-picker-column" role="listbox" aria-label="Minutes">
          <li><button type="button" className="cp-time-picker-item">00</button></li>
          <li><button type="button" className="cp-time-picker-item">15</button></li>
          <li><button type="button" className="cp-time-picker-item cp-time-picker-item-active">30</button></li>
          <li><button type="button" className="cp-time-picker-item">45</button></li>
        </ul>
      </div>
      <div className="cp-date-picker-footer">
        <span></span>
        <button type="button" className="cp-date-picker-footer-button">Done</button>
      </div>
    </div>
  </div>} />

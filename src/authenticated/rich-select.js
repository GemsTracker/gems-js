import TomSelect from 'tom-select';

const initRichSelect = (select) => {
  if (select.tomselect) {
    return;
  }

  const element = new TomSelect(select, {
    plugins: select.multiple ? ['remove_button'] : [],
    maxOptions: null,
    clearAfterSelect: true,
  });

  let changed = false;
  const commit = () => {
    if (changed) {
      changed = false;
      select.dispatchEvent(new Event('rich-select:commit'));
    }
  };
  element.on('change', () => {
    changed = true;
    if (!element.isOpen) {
      commit();
    }
  });
  element.on('dropdown_close', commit);
};

window.addEventListener('load', () => {
  document.querySelectorAll('select.rich-select').forEach(initRichSelect);
});

export default initRichSelect;
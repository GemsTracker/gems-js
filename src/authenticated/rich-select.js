import TomSelect from 'tom-select';

const initRichSelect = (select) => {
  if (select.tomselect) {
    return;
  }

  const renderWithImage = (data, escape) => {
    const url = data.style?.match(/url\(["']?(.*?)["']?\)/)?.[1];
    const image = url
      ? `<img class="rich-select-image" src="${escape(url)}" alt="">`
      : '';
    return `<div>${image}<span>${escape(data.text)}</span></div>`;
  }

  const element = new TomSelect(select, {
    allowEmptyOption: !select.multiple,
    plugins: select.multiple ? ['remove_button'] : [],
    maxOptions: null,
    clearAfterSelect: true,
    render: {
      option: renderWithImage,
      item: renderWithImage,
    }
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
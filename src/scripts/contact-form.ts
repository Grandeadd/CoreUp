import { CONTACTS, COPY, SERVICE_IDS, type Locale, type ServiceId } from '../data/site';

type FieldName = 'name' | 'direction' | 'task' | 'link';
type Channel = 'whatsapp' | 'telegram' | 'vk';

export function initContactForm(): void {
  const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
  if (!form) return;

  const locale: Locale = document.documentElement.lang === 'en' ? 'en' : 'ru';
  const strings = COPY[locale].contact.form;
  const preview = form.querySelector<HTMLElement>('[data-form-preview]');
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const name = form.elements.namedItem('name') as HTMLInputElement;
  const direction = form.elements.namedItem('direction') as HTMLSelectElement;
  const task = form.elements.namedItem('task') as HTMLTextAreaElement;
  const result = form.elements.namedItem('result') as HTMLTextAreaElement;
  const link = form.elements.namedItem('link') as HTMLInputElement;
  if (!preview || !status || !name || !direction || !task || !result || !link) return;
  const formElement = form;
  const previewElement = preview;
  const statusElement = status;

  const controls: Record<FieldName, HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement> = {
    name,
    direction,
    task,
    link,
  };

  function getErrorElement(field: FieldName): HTMLElement | null {
    return formElement.querySelector<HTMLElement>(`[data-error-for="${field}"]`) ?? null;
  }

  function setError(field: FieldName, message: string): void {
    const error = getErrorElement(field);
    const control = controls[field];
    if (error) error.textContent = message;
    if (message) control.setAttribute('aria-invalid', 'true');
    else control.removeAttribute('aria-invalid');
  }

  function validateField(field: FieldName): boolean {
    const value = controls[field].value.trim();
    let message = '';
    if (field === 'name' && !value) message = strings.errors.name;
    if (field === 'direction' && !value) message = strings.errors.direction;
    if (field === 'task' && !value) message = strings.errors.task;
    if (field === 'link' && value) {
      try {
        const url = new URL(value);
        if (url.protocol !== 'https:' && url.protocol !== 'http:') message = strings.errors.link;
      } catch {
        message = strings.errors.link;
      }
    }
    setError(field, message);
    return !message;
  }

  function validateAll(): boolean {
    const fields: FieldName[] = ['name', 'direction', 'task', 'link'];
    let firstInvalid: FieldName | null = null;
    for (const field of fields) {
      if (!validateField(field) && !firstInvalid) firstInvalid = field;
    }
    if (firstInvalid) controls[firstInvalid].focus();
    return !firstInvalid;
  }

  function buildMessage(): string {
    const selectedOption = direction.options[direction.selectedIndex];
    const values = {
      name: name.value.trim(),
      direction: direction.value ? selectedOption?.text.trim() ?? '' : '',
      task: task.value.trim(),
      result: result.value.trim(),
      link: link.value.trim(),
    };
    const lines: string[] = [strings.message.greeting];
    if (values.name) lines.push(`${strings.message.name}: ${values.name}`);
    if (values.direction) lines.push(`${strings.message.direction}: ${values.direction}`);
    if (values.task) lines.push(`${strings.message.task}: ${values.task}`);
    if (values.result) lines.push(`${strings.message.result}: ${values.result}`);
    if (values.link) lines.push(`${strings.message.link}: ${values.link}`);
    return lines.join('\n');
  }

  function hasInput(): boolean {
    return Boolean(name.value.trim() || direction.value || task.value.trim() || result.value.trim() || link.value.trim());
  }

  function updatePreview(): void {
    if (hasInput()) {
      previewElement.textContent = buildMessage();
      previewElement.classList.remove('is-empty');
    } else {
      previewElement.textContent = '';
      previewElement.classList.add('is-empty');
    }
  }

  function clearStatus(): void {
    statusElement.textContent = '';
    statusElement.classList.remove('is-error');
  }

  function selectPreviewText(): void {
    const selection = window.getSelection();
    if (!selection) return;
    const range = document.createRange();
    range.selectNodeContents(previewElement);
    selection.removeAllRanges();
    selection.addRange(range);
    previewElement.focus({ preventScroll: true });
  }

  function legacyCopy(text: string): boolean {
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.top = '-9999px';
    document.body.appendChild(helper);
    helper.select();
    let success = false;
    try {
      success = document.execCommand('copy');
    } catch {
      success = false;
    }
    helper.remove();
    return success;
  }

  async function copyText(text: string): Promise<boolean> {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fall back to the selection-based command below.
    }
    return legacyCopy(text);
  }

  function openChannel(channel: Channel, message: string): string {
    if (channel === 'whatsapp') return `${CONTACTS.whatsapp}?text=${encodeURIComponent(message)}`;
    if (channel === 'telegram') return `${CONTACTS.telegram}?text=${encodeURIComponent(message)}`;
    return CONTACTS.vk;
  }

  async function handleChannel(channel: Channel): Promise<void> {
    clearStatus();
    if (!validateAll()) return;

    const message = buildMessage();
    const copied = await copyText(message);
    if (!copied) {
      statusElement.textContent = strings.status.copyFailed;
      statusElement.classList.add('is-error');
      selectPreviewText();
      return;
    }

    statusElement.textContent = strings.status[channel];
    const url = openChannel(channel, message);
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  const fields: FieldName[] = ['name', 'direction', 'task', 'link'];
  for (const field of fields) {
    const control = controls[field];
    control.addEventListener('blur', () => validateField(field));
    const onEdit = (): void => {
      if (control.getAttribute('aria-invalid') === 'true') validateField(field);
    };
    control.addEventListener('input', onEdit);
    control.addEventListener('change', onEdit);
  }

  form.addEventListener('input', () => {
    clearStatus();
    updatePreview();
  });
  form.addEventListener('change', () => {
    clearStatus();
    updatePreview();
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (validateAll()) {
      form.querySelector<HTMLButtonElement>('[data-channel]')?.focus();
    }
  });

  form.querySelectorAll<HTMLButtonElement>('[data-channel]').forEach((button) => {
    button.addEventListener('click', () => {
      const channel = button.dataset.channel as Channel;
      if (channel === 'whatsapp' || channel === 'telegram' || channel === 'vk') {
        void handleChannel(channel);
      }
    });
  });

  document.querySelectorAll<HTMLAnchorElement>('[data-service]').forEach((link) => {
    link.addEventListener('click', () => {
      const service = link.dataset.service;
      if (service && (SERVICE_IDS as readonly string[]).includes(service)) {
        direction.value = service as ServiceId;
        direction.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
  });

  const requestedService = new URLSearchParams(window.location.search).get('service');
  if (requestedService && (SERVICE_IDS as readonly string[]).includes(requestedService)) {
    direction.value = requestedService as ServiceId;
  }

  updatePreview();
}

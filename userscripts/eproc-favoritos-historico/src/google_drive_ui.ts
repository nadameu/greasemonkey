import type { DriveConnection } from './google_drive';

export function createDriveConnectionControls(drive: DriveConnection) {
  const element = document.createElement('section');
  const status = document.createElement('p');
  const button = document.createElement('button');
  let ready = false;
  let busy = false;
  let error: string | undefined;
  let notice: string | undefined;

  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  button.type = 'button';
  button.disabled = true;
  button.addEventListener('click', onClick);
  element.append(status, button);
  update();

  const preparation = drive.prepare().then(
    () => {
      ready = true;
      update();
    },
    reason => {
      error = describeError(reason);
      button.disabled = false;
      update();
    }
  );

  return { element, preparation, refresh: update };

  async function onClick(event: Event) {
    event.preventDefault();
    if (busy) return;
    error = undefined;

    if (!ready) {
      busy = true;
      button.disabled = true;
      update();
      try {
        await drive.prepare();
        ready = true;
        notice =
          'Conexão Google pronta. Clique novamente para autorizar o acesso ao Drive.';
      } catch (reason) {
        error = describeError(reason);
      } finally {
        busy = false;
        update();
      }
      return;
    }

    busy = true;
    notice = undefined;
    button.disabled = true;
    update();
    try {
      await drive.connect();
      error = undefined;
    } catch (reason) {
      error = describeError(reason);
    } finally {
      busy = false;
      update();
    }
  }

  function update() {
    if (busy) {
      status.textContent = 'Aguardando autorização Google…';
      button.textContent = 'Aguarde…';
      button.disabled = true;
      return;
    }
    if (error) {
      status.textContent = `Não foi possível autorizar o acesso ao Google Drive: ${error}`;
      if (drive.isConnected()) {
        status.textContent += ' A autorização existente continua válida.';
      }
    } else if (drive.isConnected()) {
      status.textContent =
        'Conta Google vinculada ao armazenamento privado do Drive.';
    } else if (notice) {
      status.textContent = notice;
    } else if (!ready) {
      status.textContent = 'Carregando o serviço de autorização Google…';
    } else {
      status.textContent = 'Nenhuma conta Google vinculada.';
    }
    button.textContent = ready
      ? drive.isConnected()
        ? 'Renovar autorização'
        : 'Conectar conta Google'
      : 'Tentar carregar Google';
    button.disabled = false;
  }
}

function describeError(reason: unknown) {
  return reason instanceof Error ? reason.message : 'erro desconhecido.';
}

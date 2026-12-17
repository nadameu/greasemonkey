import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { DriveConnection } from '../src/google_drive';
import { createDriveConnectionControls } from '../src/google_drive_ui';

describe('interface de conexão do Google Drive', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('exibe conta não vinculada e depois vinculada', async () => {
    let connected = false;
    const drive = createDrive({
      isConnected: () => connected,
      connect: async () => {
        connected = true;
      },
    });
    const controls = createDriveConnectionControls(drive);
    document.body.append(controls.element);
    await controls.preparation;

    expect(controls.element.textContent).toContain(
      'Nenhuma conta Google vinculada.'
    );
    controls.element.querySelector('button')!.click();
    await waitForClick();
    expect(controls.element.textContent).toContain('Conta Google vinculada');
  });

  it('mostra falha de autorização sem indicar conexão', async () => {
    const controls = createDriveConnectionControls(
      createDrive({
        isConnected: () => false,
        connect: async () => {
          throw new Error('A autorização foi cancelada.');
        },
      })
    );
    document.body.append(controls.element);
    await controls.preparation;

    controls.element.querySelector('button')!.click();
    await waitForClick();
    expect(controls.element.textContent).toContain(
      'Não foi possível autorizar o acesso ao Google Drive'
    );
    expect(controls.element.textContent).toContain(
      'A autorização foi cancelada.'
    );
    expect(controls.element.textContent).not.toContain(
      'Conta Google vinculada'
    );
  });
});

function createDrive(overrides: {
  isConnected(): boolean;
  connect(): Promise<void>;
}): DriveConnection {
  return {
    prepare: vi.fn(async () => {}),
    isConnected: overrides.isConnected,
    connect: overrides.connect,
    read: vi.fn(async () => undefined),
    write: vi.fn(async () => {}),
  };
}

async function waitForClick() {
  await new Promise(resolve => setTimeout(resolve, 0));
}

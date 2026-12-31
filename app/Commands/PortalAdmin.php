<?php

namespace App\Commands;

use App\Libraries\PortalStore;
use CodeIgniter\CLI\BaseCommand;
use CodeIgniter\CLI\CLI;

final class PortalAdmin extends BaseCommand
{
    protected $group = 'Portal';
    protected $name = 'portal:admin';
    protected $description = 'Buat kata sandi acak untuk admin. Gunakan --reset untuk mengganti.';

    public function run(array $params)
    {
        $store = new PortalStore();
        if ($store->read('password') && ! CLI::getOption('reset')) {
            CLI::error('Admin sudah ada. Gunakan php spark portal:admin --reset untuk mengganti kata sandi.');
            return;
        }

        $password = bin2hex(random_bytes(10));
        $store->put('password', password_hash($password, PASSWORD_DEFAULT));
        CLI::write('Admin: admin');
        CLI::write('Kata sandi baru (simpan sekarang): ' . $password);
    }
}

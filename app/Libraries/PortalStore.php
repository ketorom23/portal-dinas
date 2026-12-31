<?php

namespace App\Libraries;

use PDO;

final class PortalStore
{
    public const THEMES = ['nusantara', 'cakrawala', 'warta'];
    public const PROFILE = [
        'agency' => 'Dinas Kominfo',
        'region' => 'Kabupaten Sukaraya',
        'email' => 'kominfo@sukaraya.example',
        'phone' => '(021) 0000 1234',
        'address' => 'Jl. Merdeka No. 1, Sukaraya',
        'hours' => 'Senin – Jumat, 08.00 – 16.00 WIB',
        'about' => 'Dinas Komunikasi dan Informatika mengelola informasi publik, layanan digital, serta data daerah. Kami membantu warga memperoleh informasi dan menyampaikan aspirasi kepada pemerintah daerah.',
    ];

    private PDO $db;

    public function __construct()
    {
        $this->db = new PDO('sqlite:' . WRITEPATH . 'portal.sqlite');
        $this->db->exec('CREATE TABLE IF NOT EXISTS settings (name TEXT PRIMARY KEY, value TEXT NOT NULL)');
    }

    public function read(string $key): string
    {
        $stmt = $this->db->prepare('SELECT value FROM settings WHERE name = ?');
        $stmt->execute([$key]);
        return (string) $stmt->fetchColumn();
    }

    public function put(string $key, string $value): void
    {
        $this->db->prepare('INSERT OR REPLACE INTO settings (name, value) VALUES (?, ?)')->execute([$key, $value]);
    }

    public function site(): array
    {
        return [
            'theme' => $this->read('theme') ?: self::THEMES[0],
            'profile' => (json_decode($this->read('profile'), true) ?: []) + self::PROFILE,
        ];
    }
}

<?php

namespace App\Controllers;

use App\Libraries\PortalStore;
use App\Libraries\Publications;
use CodeIgniter\Exceptions\PageNotFoundException;

class Portal extends BaseController
{
    private function authorized(): bool
    {
        $password = (new PortalStore())->read('password');
        return $password !== '' && hash_equals(hash('sha256', $password), (string) session('adminKey'));
    }

    private function page(string $mode, ?string $preview = null)
    {
        $data = (new PortalStore())->site();
        $data['items'] = $mode === 'login' ? [] : (new Publications())->all($mode === 'admin');
        $data['mode'] = $mode;
        $data['theme'] = $preview ?? $data['theme'];
        $data['base'] = rtrim(base_url(), '/') . '/';
        if ($mode === 'admin') {
            $data['uploadLimits'] = [
                'post' => ini_parse_quantity(ini_get('post_max_size')),
                'file' => min(2097152, ini_parse_quantity(ini_get('upload_max_filesize'))),
                'count' => (int) ini_get('max_file_uploads'),
            ];
        }
        if (in_array($mode, ['admin', 'login'], true)) {
            $data['csrf'] = [csrf_token(), csrf_hash()];
            $data['notice'] = session()->getFlashdata('notice');
            $data['error'] = session()->getFlashdata('error');
        }

        return $this->response->noCache()
            ->setHeader('X-Frame-Options', 'SAMEORIGIN')
            ->setBody(view('portal', ['data' => $data]));
    }

    public function index()
    {
        return $this->page('public');
    }

    public function admin()
    {
        return $this->page($this->authorized() ? 'admin' : 'login');
    }

    public function preview(string $theme)
    {
        if (! $this->authorized() || ! in_array($theme, PortalStore::THEMES, true)) {
            throw PageNotFoundException::forPageNotFound();
        }
        return $this->page('preview', $theme);
    }

    public function login()
    {
        $back = redirect()->to('admin');
        $key = 'portal_login_' . md5($this->request->getIPAddress());
        if (! service('throttler')->check($key, 6, 60)) {
            return $back->with('error', 'Terlalu banyak percobaan. Coba lagi dalam satu menit.');
        }
        $hash = (new PortalStore())->read('password');
        $password = $this->request->getPost('password');
        if ($this->request->getPost('username') !== 'admin' || ! is_string($password)
            || ! password_verify($password, $hash)) {
            return $back->with('error', 'Nama pengguna atau kata sandi salah.');
        }
        session()->regenerate(true);
        session()->set('adminKey', hash('sha256', $hash));
        return $back;
    }

    public function logout()
    {
        session()->destroy();
        return redirect()->to('admin');
    }

    public function media(string $id)
    {
        $file = (new Publications())->media((int)$id, $this->authorized());
        if (!$file) throw PageNotFoundException::forPageNotFound();
        session()->close();
        if ($file['mime']==='application/pdf') {
            $this->response->setHeader('Content-Disposition','attachment; filename="dokumen-'.$id.'.pdf"');
        }
        return $this->response->noCache()
            ->setHeader('X-Content-Type-Options','nosniff')
            ->setHeader('Content-Type',$file['mime'])
            ->setBody($file['bytes']);
    }

    public function contentToken()
    {
        $response = $this->response->noCache();
        if (! $this->authorized()) {
            return $response->setStatusCode(401)->setJSON(['error' => 'Sesi berakhir. Masuk kembali.']);
        }

        return $response->setJSON(['csrf' => csrf_hash()]);
    }

    public function content()
    {
        if (!$this->authorized()) {
            return $this->response->setStatusCode(401)->setJSON(['error'=>'Sesi berakhir. Masuk kembali.']);
        }
        try {
            $files = $this->request->getFileMultiple('files') ?? [];
            (new Publications())->change($this->request->getPost(), $files);
            return $this->response->setJSON(['ok'=>true]);
        } catch (\DomainException $e) {
            return $this->response->setStatusCode(422)->setJSON(['error'=>$e->getMessage(), 'csrf'=>csrf_hash()]);
        }
    }

    public function save()
    {
        $back = redirect()->to('admin');
        if (! $this->authorized()) {
            return $back->with('error', 'Sesi berakhir. Silakan masuk lagi.');
        }
        $store = new PortalStore();
        $theme = $this->request->getPost('theme');
        if ($theme !== null) {
            if (! in_array($theme, PortalStore::THEMES, true)) {
                return $back->with('error', 'Template tidak tersedia.');
            }
            $store->put('theme', $theme);
            return $back->with('notice', 'Template ' . ucfirst($theme) . ' sudah aktif di situs publik.');
        }

        $profile = [];
        foreach (PortalStore::PROFILE as $key => $default) {
            $value = $this->request->getPost($key);
            if (! is_string($value) || trim($value) === '' || mb_strlen($value) > ($key === 'about' ? 1200 : 120)) {
                return $back->with('error', 'Pastikan seluruh kolom profil terisi dan sesuai batas karakter.');
            }
            $profile[$key] = trim($value);
        }
        if (! filter_var($profile['email'], FILTER_VALIDATE_EMAIL) || ! preg_match('/^[0-9()+ .-]{5,32}$/', $profile['phone'])) {
            return $back->with('error', 'Periksa kembali alamat surel dan nomor telepon.');
        }
        $store->put('profile', json_encode($profile, JSON_THROW_ON_ERROR));
        return redirect()->to(base_url('admin') . '#profil')->with('notice', 'Profil dinas sudah diperbarui.');
    }
}

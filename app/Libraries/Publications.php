<?php

namespace App\Libraries;

use CodeIgniter\HTTP\Files\UploadedFile;
use DomainException;
use PDO;

final class Publications
{
    private PDO $db;
    private const TYPES = ['kategori','berita','kegiatan','galeri','pengumuman','layanan','dokumen','faq'];
    private const FIELDS = ['kind','title','category','body','day','hour','place','tag','steps','icon','cover','published'];

    public function __construct()
    {
        $this->db = new PDO('sqlite:' . WRITEPATH . 'portal.sqlite');
        $this->db->exec('PRAGMA foreign_keys=ON');
        $this->db->exec('PRAGMA busy_timeout=4000');
        if (! $this->db->query("SELECT 1 FROM sqlite_master WHERE type='table' AND name='publication'")->fetchColumn()) {
            $this->initialize();
        }
    }

    private function initialize(): void
    {
        $this->db->beginTransaction();
        $this->db->exec('CREATE TABLE IF NOT EXISTS publication (
            id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, title TEXT NOT NULL,
            category INTEGER REFERENCES publication(id) ON DELETE RESTRICT, body TEXT,
            day TEXT, hour TEXT, place TEXT, tag TEXT, steps TEXT, icon TEXT, cover TEXT,
            published INTEGER NOT NULL, revision INTEGER NOT NULL DEFAULT 1
        )');
        $this->db->exec('CREATE TABLE IF NOT EXISTS attachment (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            owner INTEGER NOT NULL REFERENCES publication(id) ON DELETE CASCADE,
            mime TEXT NOT NULL, bytes BLOB NOT NULL
        )');
        $this->db->exec('CREATE INDEX IF NOT EXISTS media_owner ON attachment(owner)');
        if (! $this->db->query('SELECT COUNT(*) FROM publication')->fetchColumn()) {
            $seed = json_decode(file_get_contents(APPPATH.'Database/portal-seed.json'), true, 512, JSON_THROW_ON_ERROR);
            foreach ($seed as $row) {
                if (isset($row['offset'])) {
                    $row['day'] = (new \DateTimeImmutable('today', new \DateTimeZone('Asia/Jakarta')))
                        ->modify('+'.$row['offset'].' days')->format('Y-m-d');
                }
                $this->insert($row + ['published'=>1]);
            }
        }
        $this->db->commit();
    }

    private function insert(array $row): int
    {
        $columns = implode(',', self::FIELDS);
        $params = implode(',', array_fill(0, count(self::FIELDS), '?'));
        $this->db->prepare("INSERT INTO publication ($columns) VALUES ($params)")
            ->execute(array_map(fn($key) => $row[$key] ?? null, self::FIELDS));
        return (int) $this->db->lastInsertId();
    }

    public function all(bool $admin): array
    {
        $filter = $admin ? '' : 'WHERE p.published=1';
        $rows = $this->db->query("SELECT p.*, c.title AS categoryName FROM publication p
            LEFT JOIN publication c ON p.category=c.id $filter ORDER BY p.day DESC, p.id DESC")->fetchAll(PDO::FETCH_ASSOC);
        $media = [];
        foreach ($this->db->query("SELECT a.id,a.owner FROM attachment a JOIN publication p ON a.owner=p.id $filter ORDER BY a.id") as $file) {
            $media[$file['owner']][] = (int)$file['id'];
        }
        foreach ($rows as &$item) {
            $item['media'] = $media[$item['id']] ?? [];
        }
        return $rows;
    }

    public function media(int $id, bool $admin): ?array
    {
        $q = $this->db->prepare('SELECT a.mime,a.bytes FROM attachment a JOIN publication p ON a.owner=p.id
            WHERE a.id=? AND (p.published=1 OR ?=1)');
        $q->bindValue(1,$id,PDO::PARAM_INT);
        $q->bindValue(2,(int)$admin,PDO::PARAM_INT);
        $q->execute();
        return $q->fetch(PDO::FETCH_ASSOC) ?: null;
    }

    private function normalize(array $input, string $kind): array
    {
        $field = static function(string $name, int $max, bool $required=false) use ($input): string {
            $value = is_string($input[$name] ?? null) ? trim($input[$name]) : '';
            if (($required && $value==='') || mb_strlen($value)>$max) {
                throw new DomainException('Periksa isian wajib dan batas panjang teks.');
            }
            return $value;
        };
        $row = [
            'kind'=>$kind, 'title'=>$field('title',$kind==='kategori'?60:180,true),
            'published'=>(int)($kind==='kategori' || ($input['published'] ?? '')==='1'),
        ];
        if ($kind==='kategori') {
            $check = $this->db->prepare("SELECT id FROM publication WHERE kind='kategori' AND title=? COLLATE NOCASE AND id<>?");
            $check->execute([$row['title'],(int)($input['id']??0)]);
            if ($check->fetchColumn()) throw new DomainException('Nama kategori sudah digunakan.');
            return $row;
        }
        $row['body']=$field('body',30000,!in_array($kind,['galeri','dokumen'],true));
        if ($kind==='berita') {
            $check = $this->db->prepare("SELECT id FROM publication WHERE id=? AND kind='kategori'");
            $check->execute([$field('category',12,true)]);
            $row['category']=$check->fetchColumn();
            if (!$row['category']) throw new DomainException('Pilih kategori berita yang tersedia.');
        }
        if (!in_array($kind,['faq','layanan'],true)) {
            $date=$field('day',10,true);
            $parsed=\DateTimeImmutable::createFromFormat('!Y-m-d',$date);
            if (!$parsed || $parsed->format('Y-m-d')!==$date) throw new DomainException('Tanggal tidak valid.');
            $row['day']=$date;
        }
        if ($kind==='kegiatan') {
            $row['hour']=$field('hour',5,true);
            if (!preg_match('/^(?:[01]\d|2[0-3]):[0-5]\d$/',$row['hour'])) throw new DomainException('Jam tidak valid.');
            $row['place']=$field('place',180,true);
        }
        if ($kind==='layanan') {
            $row['steps']=$field('steps',3000,true);
            $row['tag']=$field('tag',60,true);
            $row['icon']=$field('icon',30,true);
        }
        return $row;
    }

    private function attach(int $owner, UploadedFile $file, bool $pdf): void
    {
        if (!$file->isValid() || $file->getSize()>2*1024*1024) {
            throw new DomainException('Unggahan gagal. Ukuran maksimal 2 MB per berkas.');
        }
        $path=$file->getTempName();
        $mime=$file->getMimeType();
        if ($pdf) {
            if ($mime!=='application/pdf' || file_get_contents($path,false,null,0,5)!=='%PDF-') {
                throw new DomainException('Dokumen harus berupa PDF.');
            }
        } else {
            $info=@getimagesize($path);
            if (!$info || $info['mime']!==$mime || !in_array($mime,['image/jpeg','image/png','image/webp'],true)
                || $info[0]*$info[1]>24000000) {
                throw new DomainException('Gunakan gambar JPG, PNG, atau WebP hingga 24 megapiksel.');
            }
        }
        $q=$this->db->prepare('INSERT INTO attachment(owner,mime,bytes) VALUES(?,?,?)');
        $q->bindValue(1,$owner,PDO::PARAM_INT);
        $q->bindValue(2,$mime);
        $q->bindValue(3,file_get_contents($path),PDO::PARAM_LOB);
        $q->execute();
    }

    public function change(array $input, array $files): void
    {
        $kind=$input['kind']??'';
        $id=(int)($input['id']??0);
        $action=$input['action']??'';
        if (!in_array($kind,self::TYPES,true) || !in_array($action,['save','delete','toggle'],true)
            || (!$id && $action!=='save')) throw new DomainException('Permintaan tidak valid.');

        $this->db->beginTransaction();
        try {
            $old=[];
            if ($id) {
                $q=$this->db->prepare('UPDATE publication SET revision=revision+1 WHERE id=? AND revision=? AND kind=?');
                $q->execute([$id,(int)($input['revision']??0),$kind]);
                if (!$q->rowCount()) throw new DomainException('Konten telah berubah. Muat ulang halaman untuk melihat versi terbaru.');
                $old=$this->db->query("SELECT * FROM publication WHERE id=$id")->fetch(PDO::FETCH_ASSOC);
            }
            if ($action==='delete') {
                if ($kind==='kategori' && $this->db->query("SELECT id FROM publication WHERE category=$id")->fetchColumn()) {
                    throw new DomainException('Pindahkan berita dalam kategori ini ke kategori lain terlebih dahulu.');
                }
                $this->db->exec("DELETE FROM publication WHERE id=$id");
            } elseif ($action==='toggle') {
                if ($kind==='kategori') throw new DomainException('Kategori tidak memiliki status terbit.');
                $this->db->exec("UPDATE publication SET published=1-published WHERE id=$id");
            } else {
                $row=$this->normalize($input,$kind);
                if ($id) {
                    $set=implode(',',array_map(fn($key)=>$key.'=?',array_keys($row)));
                    $this->db->prepare("UPDATE publication SET $set WHERE id=$id")->execute(array_values($row));
                } else {
                    $id=$this->insert($row);
                }
                $gallery=$kind==='galeri';
                $pdf=$kind==='dokumen';
                $files=array_filter($files,fn($file)=>$file instanceof UploadedFile && $file->getError()!==UPLOAD_ERR_NO_FILE);
                if ((int)($input['fileCount'] ?? 0) !== count($files)) {
                    throw new DomainException('Sebagian berkas tidak diterima. Unggah dalam beberapa tahap.');
                }
                if ($files && !in_array($kind,['galeri','berita','kegiatan','pengumuman','dokumen'],true)) {
                    throw new DomainException('Jenis konten tidak menerima berkas.');
                }
                if (count($files)>($gallery?12:1)) throw new DomainException('Jumlah berkas berlebih.');
                $remove=(array)($input['remove']??[]);
                if (in_array('cover',$remove,true) || (!$gallery && $files)) {
                    $this->db->exec("UPDATE publication SET cover=NULL WHERE id=$id");
                }
                if (!$gallery && $files) $this->db->exec("DELETE FROM attachment WHERE owner=$id");
                $delete=$this->db->prepare('DELETE FROM attachment WHERE owner=? AND id=?');
                foreach ($remove as $fileId) {
                    if (is_string($fileId) && ctype_digit($fileId)) $delete->execute([$id,(int)$fileId]);
                }
                foreach ($files as $file) $this->attach($id,$file,$pdf);
                $count=(int)$this->db->query("SELECT COUNT(*) FROM attachment WHERE owner=$id")->fetchColumn();
                if ($gallery && ($old['cover']??null) && !in_array('cover',$remove,true)) $count++;
                if (($gallery || $pdf) && !$count) throw new DomainException($pdf?'Pilih dokumen PDF.':'Tambahkan minimal satu foto.');
                if ($gallery && $count>12) throw new DomainException('Maksimal 12 foto dalam satu album.');
            }
            $this->db->commit();
        } catch (\Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }
}

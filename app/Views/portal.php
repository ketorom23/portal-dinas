<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?= $data['mode'] === 'public' ? '' : 'Admin · ' ?><?= esc($data['profile']['agency'].' · '.$data['profile']['region']) ?></title>
    <link rel="icon" href="<?= base_url('lambang.svg') ?>">
    <link rel="stylesheet" href="<?= base_url('build/style.css') ?>?v=<?= filemtime(FCPATH.'build/style.css') ?>">
</head>
<body>
    <div id="root"></div>
    <noscript>Aktifkan JavaScript untuk membuka portal ini.</noscript>
    <script id="portal-data" type="application/json"><?= json_encode($data, JSON_HEX_TAG | JSON_HEX_AMP | JSON_THROW_ON_ERROR) ?></script>
    <script type="module" src="<?= base_url('build/portal.js') ?>?v=<?= filemtime(FCPATH.'build/portal.js') ?>"></script>
</body>
</html>

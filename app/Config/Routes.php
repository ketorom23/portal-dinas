<?php

use CodeIgniter\Router\RouteCollection;

/** @var RouteCollection $routes */
$routes->get('/', 'Portal::index');
$routes->get('admin', 'Portal::admin');
$routes->post('admin/login', 'Portal::login');
$routes->post('admin/logout', 'Portal::logout');
$routes->post('admin/simpan', 'Portal::save');
$routes->get('admin/preview/(:alpha)', 'Portal::preview/$1');
$routes->post('admin/konten', 'Portal::content');
$routes->get('admin/token', 'Portal::contentToken');
$routes->get('media/(:num)', 'Portal::media/$1');

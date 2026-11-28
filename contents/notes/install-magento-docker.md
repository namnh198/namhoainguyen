---
title: "Installing Magento via Docker"
date: 2026-08-22
slug: install-magento-docker
tags: ["Linux", "MacOS", "Magento", "Web Dev"]
draft: true
---

## **What’s Magento**

1. Open-Source PHP eCommerce
2. Large community
3. Full-featured eCommerce Platform (Products, Checkout, Order, Customer,…)
4. Incredibly flexible & highly structured
5. Very steep learning curve due to complexity
6. Enterprise edition & cloud edition available

## **Prerequisites**

In this note, we will install Magento version 2.4.6-p2. It’s required some equipments. If you install another version, please check system requirements firstly.

1. **PHP** >= 8.1 (should use PHP 8.2)
2. **Composer** >= 2.2
3. **MySQL** >= 8.0 (MariaDB >= 10.6)
4. **Opensearch** >= 2.5
5. **Redis** >= 7.0 (Optional - Handle cache and session if not, can use file)
6. **RabbitMQ** >= 3.11 (Optional)
7. **Varnish** >= 6 (Optional - Handle full page-cache)

## **Docker**

If you do not understand Docker. You can read note firstly: [**docker**](https://namhoainguyen-namnh198s-projects.vercel.app/notes/docker)

### **Folder structured**

```
/ # root folder
├─ .docker/
│  ├─ nginx
│  │  ├─ nginx.conf
│  │  ├─ vhost.conf
│  ├─ mysql
│  │  ├─my.cnf
│  ├─ php
│  │  ├─ php.ini
│  │  ├─ php-fpm.conf
│  ├─ .env
│  ├─ docker-compose.yml
├─ html/
│  ├─ # Source code Magento
```

### **List services (Required)**

```yaml
version: '3.5'
services:
  nginx:
	  #...
  generic:
	  #...
  fpm:
	  #...
  fpm-debug:
	  #...
  mysql:
	  #...
  opensearch:
	  #...
```

Explain container:

- `generic` : include common configuration for `php-fpm`
- `fpm` , `fpm-debug`: PHP-FPM (split 2 services to optimize performance)
- `nginx`, `mysql`, `opensearch`: Configuration for  Nginx Web-Server, MySQL, Opensearc
- Environment Variables

    ```yaml
    MAIN_DOMAIN=!LOCAL_DOMAIN! # REPLACE TO YOUR DOMAIN
    #NGINX_VER=1.23.2
    #DOCKER_VER_TAG=1.4.2
    #PHP_VER=8.2 # DEFAULT USE PHP 8.2
    #DOCUMENT_ROOT=/app/pub
    #SOURCE_PATH= # CHANGE IF MAGENTO DOCUMENT ROOT NOT IN HTML FOLDER
    #MAGENTO_RUN_MODE=developer
    #ENABLE_SENDMAIL=true
    #PHP_MEMORY_LIMIT=4G
    #EXT_PHP_EXTENSION=sodium
    #UPLOAD_MAX_FILESIZE=128M
    ```

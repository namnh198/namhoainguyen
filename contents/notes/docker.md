---
title: "Docker"
description: "Docker cheat sheet: what it is, how to install it, and the image and container commands I use most."
date: 2026-11-26
slug: docker
tags: ["Linux", "MacOS", "Skills", "Tools"]
publish: true
pinned: true
---

## What & Why?

- Docker is an open-source virtualization technology that makes it easy to build, test and deploy applications.
- You can ship your applications in a container environment that houses everything your application need to run (tools, config, code,…)

### Abbreviate

- `ps` = process status: check running container (with `a` argument to show all)
- `i` = interactive: used in `docker exec` or `docker run`
- `t` = terminal: used in `docker exec` or `docker run`
- `m` = memory
- `v` = volume: mount volume in/out containers
- `-rm` = remove: create temporary a container (will be removed after exits)

## Installation

- [Official docs](https://docs.docker.com/engine/install/).
- Client: [OrbStack](https://orbstack.dev/), [official apps](https://docs.docker.com/get-started/get-docker/).

    > [!note]
    > OrbStack supports `container.orb.local` which points to the local server. It also supports logs, debugging and opening a terminal inside the container.

- [Docker Hub Container](https://hub.docker.com/)
- Troubleshooting
    - `Got permission denied while trying to connect to the Docker daemon socket` → check [this](https://www.digitalocean.com/community/questions/how-to-fix-docker-got-permission-denied-while-trying-to-connect-to-the-docker-daemon-socket)
    - `Another application changed your Desktop configurations` → check [this](https://github.com/docker/for-mac/issues/7109)

## References

- Play with Docker - [right on the web](https://labs.play-with-docker.com/)

## General

```bash
# docker's version
docker --version

# Remove any resources
docker system prune

# where're images stored?
docker info # normally: /var/lib/docker

```

```bash
# ram & cpu usages
docker stats
docker stats <container_name|container_id>

# get ip address
docker inspect <container_name|container_id> | grep IPAddress

# check image's info
docker inspect <image_id>
```

## Images

```markdown
# Build image with Dockerfile
docker buildx build -t v2daimg .
# docker build -t <img_name> .
# image name must be in lowercase
# run again to update the build

# Set target platform for build
docker buildx build -t v2daimg --platform=linux/amd64 .

# To know the host platform within a running container
docker run --rm <image_name> uname -m
# eg: aarch64

# don't use the cached layer from previous build
docker build --no-cache -t img_name .

# Custom Dockerfile.abc
docker build -t <img_name> . -f Dockerfile.abc
```

- More about `--platform`
- More about `Dockerfile`
    - [Building best practices | Docker Docs](https://docs.docker.com/build/building/best-practices/)
    - [Dockerfile reference | Docker Docs](https://docs.docker.com/reference/dockerfile/) ← check meaning of terms like `FROM`, `CMD` , `ENTRYPOINT`,…
    - Can’t use something like `COPY...` ← [docs](https://docs.docker.com/reference/dockerfile/#copy)
    - `Dockerfile` example

        ```docker
        FROM php:8.5-fpm

        ENV PHP_EXTENSIONS=sodium

        RUN apt-get update && apt-get install -y --no-install-recommends \
         libmcrypt-dev \
         openssl \
         curl \
         git \
         vim \
         unzip \
         cron

        RUN docker-php-ext-install -j$(nproc) \
        	bcmath \
          pdo_mysql \
          tokenizer \
          $PHP_EXTENSIONS


        RUN /bin/sh -c docker-php-ext-enable \
        	bcmath \
          pdo_mysql \
          tokenizer \
          $PHP_EXTENSIONS

        RUN curl -sS https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer

        ADD php.docker-entroypoint.sh /usr/local/bin/

        RUN ["chmod", "+x", "/usr/local/bin/php.docker-entroypoint.sh"]

        ENTRYPOINT [ "/usr/local/bin/php.docker-entroypoint.sh" ]

        CMD ["php-fpm"]
        ```

- Connect to container via `SSH`
    - First, setup a `SSH` server inside the container

        ```docker
        FROM ubuntu:20.04

        RUN apt-get update && apt-get install -y openssh-server
        RUN mkdir /var/run/sshd
        RUN echo 'root:THEPASSWORDYOUCREATED' | chpasswd
        RUN sed -i 's/#*PermitRootLogin prohibit-password/PermitRootLogin yes/g' /etc/ssh/sshd_config

        # SSH login fix. Otherwise user is kicked off after login
        RUN sed -i 's@session\s*required\s*pam_loginuid.so@session optional pam_loginuid.so@g' /etc/pam.d/sshd

        ENV NOTVISIBLE "in users profile"
        RUN echo "export VISIBLE=now" >> /etc/profile

        EXPOSE 22
        CMD ["/usr/sbin/sshd", "-D"]
        ```

    - Then, connect to that via `SSH` in the container

        ```bash
        docker run -p 52022:22 container1
        ssh -p 52022 myuser@RemoteServer
        ```


```bash
# list images on the host
docker images

# list all
docker images -a
```

```bash
# Remove a specific image
docker image rm <IMAGE_ID>

# Remove all unused images
docker system prune -a
```

**Dangling images** are layers that have no relationship to any tagged images.

```bash
# list dangling images
docker images -f dangling=true
```

```bash
# remove dangling images
docker images purge
```

If you use `docker image -a` and see a lot of `<none>:<none>` images. Don’t worry to fast, if they’re dangling images, they take spaces. Otherwise , they’re harmless to you drive!. Check this [StackOverflow question](https://stackoverflow.com/a/53224187/1323473)

## Containers

> [!note]
> In ObStack, check **Logs** tab to see the logs inside a container! For example, when a container fails to start.

Creating a new container

```bash
# Quickly create a testing container from an image
docker create --name container_test -t -i imageId bash
docker start container_test
docker exec -it container_test bash
```

```bash
docker run --name <container_name> -dp 3000:3000 -v todo-db:/etc/todos imageId
```

`*-d` = `--detach` (run in background), `-p` = `--publish` (map ports). 3000 (left) is the host port, 3000 (right) is the container host. `-it` to enable interactive mode (then use `ctrl+p`, `ctrl+q` to detach from running container). Without `-it`, `ctrl+p`, `ctrl+q` may not work!*

```bash
# run a container with docker-compose
docker compose up
# legacy: docker-compose up

# with custom docker-compose file
docker compose -f compose.admin.yaml up -d
# docker-compose -f docker-compose.admin.yml up -d
```

`*-d` = detach. `-it` not availbale for `docker compose`!*

```bash
# If you run 2 container in the same folder name
docker compose -p "project_1" up -d
docker compose -p "project_2" up -d
# docker-compose -p "project_1" up -d
# docker-compose -p "project_2" up -d
```

FROM docker.io/pandoc/core:latest

USER root
RUN apk add --no-cache bash findutils

COPY convert.sh /usr/local/bin/convert
RUN chmod +x /usr/local/bin/convert

WORKDIR /data
ENTRYPOINT ["/usr/local/bin/convert"]

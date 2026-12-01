FROM php:8.2-apache

# Install PDO MySQL extension and enable Apache modules
RUN docker-php-ext-install pdo pdo_mysql \
    && a2enmod headers rewrite

# Copy application source for self-contained production image builds
COPY . /var/www/html/

# Ensure runtime writable directories for cover uploads and SQLite database
RUN mkdir -p /var/www/html/uploads/covers /var/www/html/database \
    && chown -R www-data:www-data /var/www/html/uploads /var/www/html/database \
    && chmod -R 775 /var/www/html/uploads /var/www/html/database

<?php

$HOSTNAME    = "";
$USERNAME    = "";
$DB_PASSWORD = "";
$DB_NAME     = "";

$conectar = new mysqli($HOSTNAME, $USERNAME, $DB_PASSWORD, $DB_NAME, 3306);

if ($conectar->connect_error) {
    die("Error al conectar con DB: " . $conectar->connect_error);
}

?>
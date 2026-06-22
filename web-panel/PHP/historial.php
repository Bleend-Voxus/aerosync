<?php
 
// =========================
// CONEXIÓN
// =========================
 
include_once 'conexion.php';
 
// =========================
// CONSULTAR MISIONES
// =========================
 
$resultado = mysqli_query($conectar, "
    SELECT id, drone_id, fecha, waypoints, velocidad, altitud, estado
    FROM misiones
    ORDER BY fecha DESC
");
 
// =========================
// FILAS
// =========================
 
if (mysqli_num_rows($resultado) === 0): ?>
 
    <tr>
        <td colspan="7" class="vacio">No hay misiones registradas aún</td>
    </tr>
 
<?php else: ?>
 
    <?php while ($fila = mysqli_fetch_assoc($resultado)): ?>
        <tr>
            <td><?= $fila['id'] ?></td>
            <td><?= htmlspecialchars($fila['drone_id']) ?></td>
            <td><?= $fila['fecha'] ?></td>
            <td><?= $fila['waypoints'] ?></td>
            <td><?= $fila['velocidad'] ?> m/s</td>
            <td><?= $fila['altitud'] ?> m</td>
            <td>
                <span class="estado estado-enviada">
                    <?= htmlspecialchars($fila['estado']) ?>
                </span>
            </td>
        </tr>
    <?php endwhile; ?>
 
<?php endif; ?>
 
<?php mysqli_close($conectar); ?>
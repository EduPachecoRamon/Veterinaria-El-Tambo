<?php

namespace Tests\Feature;

use App\Http\Middleware\VerificarFirebase;
use Illuminate\Http\Request;
use Tests\TestCase;

class AdminBoardTest extends TestCase
{
    public function test_adminboard_exige_autenticacion(): void
    {
        $this->getJson('/api/admin/acceso')->assertUnauthorized();
    }

    private function identidad(string $uid): void
    {
        $this->app->instance(VerificarFirebase::class, new class($uid) extends VerificarFirebase {
            public function __construct(private string $uid) {}
            public function handle(Request $request, \Closure $next): \Symfony\Component\HttpFoundation\Response
            {
                $request->attributes->set('firebase_uid', $this->uid);
                return $next($request);
            }
        });
    }

    public function test_cliente_no_puede_elegir_rol_admin(): void
    {
        config()->set('services.clinica.admin_uids', 'uid-admin');
        $this->identidad('uid-cliente');
        $this->getJson('/api/yo?rol=administrador')->assertOk()->assertJsonPath('rol', 'cliente');
        $this->getJson('/api/admin/acceso?rol=administrador', ['X-Role'=>'administrador'])->assertForbidden()->assertJsonPath('code','ADMIN_FORBIDDEN');
        $this->postJson('/api/admin/productos', ['rol'=>'administrador'])->assertForbidden();
    }

    public function test_admin_autorizado_y_revocacion_de_rol(): void
    {
        config()->set('services.clinica.admin_uids', 'uid-admin');
        $this->identidad('uid-admin');
        $this->getJson('/api/yo')->assertOk()->assertJsonPath('rol','administrador');
        $this->getJson('/api/admin/acceso')->assertOk()->assertExactJson(['rol'=>'administrador','autorizado'=>true])->assertHeader('Cache-Control','no-store, private');
        config()->set('services.clinica.admin_uids', '');
        $this->getJson('/api/admin/acceso')->assertForbidden();
        $this->getJson('/api/yo')->assertOk()->assertJsonPath('rol','cliente');
    }
}

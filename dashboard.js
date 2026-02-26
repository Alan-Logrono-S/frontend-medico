const API_URL ='http://localhost:4000/api';

let globalPacientes = [], globalEspecialidades = [], globalCitas = [];

document.addEventListener('DOMContentLoaded', async () =>{
    usuario = JSON.parse(localStorage.getItem('usuario'));
    if(!usuario) return window.location.href = 'index.html';

    document.getElementById('saludo-user').textContent = `Bienvenido ${usuario.nombre} ${usuario.apellido}`;
    await obtenerTodo();
});

async function obtenerTodo() {
    await listarPacientes();
    await listarEspecialidades();
    await listarCitas();
}

///====== PACIENTES ========

async function listarPacientes() {
    globalPacientes =  await(await fetch (`${API_URL}/pacientes`)).json();

    document.getElementById('tabla-pacientes').innerHTML = globalPacientes.map(pa =>`
        <tr>
            <td>${pa.nombre}</td>
            <td>${pa.apellido}</td>
            <td>${pa.fecha_nacimiento ? pa.fecha_nacimiento.split('T') [0] : 'S/F' }</td>
            <td>${pa.genero}</td>
            <td>${pa.ciudad}</td>
            <td>${pa.direccion}</td>
            <td>${pa.telefono}</td>
            <td>${pa.email}</td>
            <td>
                <button class="btn-edit" onClick="agregarPacientes('${pa._id}')">Editar</button>
                <button class="btn-delete" onClick="eliminar('pacientes','${pa._id}')">Eliminar</button>
            </td>
        </tr>`
    ).join('');

    document.getElementById('ci-paciente').innerHTML = '<option value="">Seleccionar Paciente</option>' + 
    globalPacientes.map(p =>` <option value='${p._id}'>${p.nombre} ${p.apellido}</option>`).join('');
};


document.getElementById('form-pacientes').addEventListener('submit',async (e)=>{
    e.preventDefault();

    const id =document.getElementById('pa._id').value;
    const body = {
        cedula: document.getElementById('pa-cedula').value,
        nombre : document.getElementById('pa-nombre').value,
        apellido : document.getElementById('pa-apellido').value,
        fecha_nacimiento : document.getElementById('pa-fecha').value,
        genero : document.getElementById('pa-genero').value,
        ciudad : document.getElementById('pa-ciudad').value,
        direccion : document.getElementById('pa-direccion').value,
        telefono : document.getElementById('pa-telefono').value,
        email : document.getElementById('pa-email').value
    }

    await fetch(`${API_URL}/pacientes${id ? '/'+ id : ''}`,{
        method: id ? 'PUT' : 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify(body)
    })

    e.target.reset();
    document.getElementById('pa._id').value = '';
    await obtenerTodo();
});

function agregarPacientes(id){
    const p = globalPacientes.find(x => x._id === id);
    if(!p) return;
    document.getElementById('pa._id').value = p._id;
    document.getElementById('pa-nombre').value = p.nombre;
    document.getElementById('pa-apellido').value = p.apellido;
    document.getElementById('pa-fecha').value = p.fecha_nacimiento ? p.fecha_nacimiento.split('T') [0]: '';
    document.getElementById('pa-genero').value = p.genero;
    document.getElementById('pa-ciudad').value = p.ciudad;
    document.getElementById('pa-direccion').value = p.direccion;
    document.getElementById('pa-telefono').value = p.telefono;
    document.getElementById('pa-email').value = p.email;

    window.scrollTo(0,0);
    
};


///====== ESPECILIDADES ========

async function listarEspecialidades() {
    globalEspecialidades =  await(await fetch (`${API_URL}/especialidades`)).json();

    document.getElementById('tabla-especialidades').innerHTML = globalEspecialidades.map(es =>`
        <tr>
            <td>${es.codigo}</td>
            <td>${es.nombre}</td>
            <td>${es.descripcion}</td>

            <td>
                <button class="btn-edit" onClick="agregarEspecialidades('${es._id}')">Editar</button>
                <button class="btn-delete" onClick="eliminar('especialidades','${es._id}')">Eliminar</button>
            </td>
        </tr>`
    ).join('');

    document.getElementById('ci-especialidad').innerHTML = '<option value="">Seleccionar Especialidad</option>' + 
    globalEspecialidades.map(e =>` <option value='${e._id}'>${e.nombre}</option>`).join('');
};


document.getElementById('form-especialidades').addEventListener('submit',async (e)=>{
    e.preventDefault();

    const id =document.getElementById('es._id').value;
    const body = {
        codigo : document.getElementById('es-codigo').value,
        nombre : document.getElementById('es-nombre').value,
        descripcion : document.getElementById('es-descripcion').value
    }

    await fetch(`${API_URL}/especialidades${id ? '/'+ id : ''}`,{
        method: id ? 'PUT' : 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify(body)
    })

    e.target.reset();
    document.getElementById('es._id').value = '';
    await obtenerTodo();
});

function agregarEspecialidades(id){
    const e = globalEspecialidades.find(x => x._id === id);
    if(!e) return;
    document.getElementById('es._id').value = e._id;
    document.getElementById('es-codigo').value = e.codigo;
    document.getElementById('es-nombre').value = e.nombre;
    document.getElementById('es-descripcion').value = e.descripcion;

    window.scrollTo(0,0);
    
};


///====== CITAS ========

async function listarCitas() {
    globalCitas =  await(await fetch (`${API_URL}/citas`)).json();

    document.getElementById('tabla-citas').innerHTML = globalCitas.map(ci => {
        

        const pa = typeof ci.id_paciente === 'object' ? ci.id_paciente : globalPacientes.find(p => p._id === ci.id_paciente);
    

        const es = typeof ci.id_especialidad === 'object' ? ci.id_especialidad : globalEspecialidades.find(e => e._id === ci.id_especialidad);

        return `
            <tr>
                <td>${ci.codigo}</td>
                <td>${ci.descripcion}</td>
                <td>${pa ? pa.nombre + ' ' + pa.apellido : 'No encontrado'}</td>
                <td>${es ? es.nombre : 'No encontrado'}</td>
        
                <td>
                    <button class="btn-edit" onClick="agregarCitas('${ci._id}')">Editar</button>
                    <button class="btn-delete" onClick="eliminar('citas','${ci._id}')">Eliminar</button>
                </td>
            </tr>`
    }).join('');
};


document.getElementById('form-citas').addEventListener('submit',async (e)=>{
    e.preventDefault();

    const id =document.getElementById('ci._id').value;
    const body = {
        codigo : document.getElementById('ci-codigo').value,
        descripcion : document.getElementById('ci-descripcion').value,
        id_paciente : document.getElementById('ci-paciente').value,
        id_especialidad : document.getElementById('ci-especialidad').value,
    }

    if(!body.id_paciente || !body.id_especialidad) return alert('Seleccione un paciente y/o especialidad');

    await fetch(`${API_URL}/citas${id ? '/'+ id : ''}`,{
        method:id ? 'PUT' : 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify(body)
    });

    e.target.reset();
    document.getElementById('ci._id').value = '';
    await obtenerTodo();
});

function agregarCitas(id){
    const c = globalCitas.find(x => x._id === id);
    if(!c) return;
    document.getElementById('ci._id').value = c._id;
    document.getElementById('ci-codigo').value = c.codigo;
    document.getElementById('ci-descripcion').value = c.descripcion;
    document.getElementById('ci-paciente').value = c.id_paciente;
    document.getElementById('ci-especialidad').value = c.id_especialidad;


    window.scrollTo(0,0);
    
};

//ESPECIALES

async function eliminar(entidad, id){
    if(confirm('¿Eliminar Parametro?')){
        await fetch(`${API_URL}/${entidad}/${id}`,{
            method:'DELETE'
        });
        await obtenerTodo();
    }
};

function seccion(id){
    document.querySelectorAll('.modulo').forEach(m => m.style.display= 'none');
    document.getElementById(`sec-${id}`).style.display="block";
};

function logout() {
    localStorage.clear();
    window.location.href = 'index.html';
};
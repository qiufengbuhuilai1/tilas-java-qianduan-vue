<script setup>
import { ref ,onMounted} from 'vue';
import { queryAllApi,AddApi,queryByIdApi,updateApi,deleteByIdApi} from '@/api/dept';
import { ElMessage ,ElMessageBox} from 'element-plus';


onMounted(()=>{
  search();
})

const search = async () => {
    const result=await queryAllApi();
    if(result.code){
      deptList.value=result.data;
    }
}

const deptList = ref([]);

//Dialog对话框
const dialogFormVisible = ref(false);
const formTitle = ref('');

const dept = ref({name:''});
const save = async () => {

  // 校验表单
  if (!deptFormRef.value) return;
  deptFormRef.value.validate(async (valid) => {//validate方法会触发表单的校验规则，参数valid表示校验结果，如果valid为true，表示表单校验通过；如果valid为false，表示表单校验失败。
    if (!valid) {
      ElMessage.error('输入信息有误');
    }
    else{
      let result;
      if(dept.value.id){//修改
        result=await updateApi(dept.value);
      }else{//新增
        result=await AddApi(dept.value);
      }

      if(result.code){
        ElMessage.success('操作成功');
        dialogFormVisible.value=false;
        search();
      }else{
        ElMessage.error(result.msg);
      }
    }
  });
}

const addDept = () => {
  dialogFormVisible.value=true;
  formTitle.value='新增部门';
  dept.value={name:''};

  //重置表单的校验规则--清除之前的校验状态
  if (deptFormRef.value){
    deptFormRef.value.resetFields();
  }
}


//表单校验
const rules = ref({
  name: [
    { required: true, message: '请输入部门名称', trigger: 'blur' },
    { min: 2, max: 10, message: '部门名称长度必须在2到10之间', trigger: 'blur' }
  ]
})

const deptFormRef = ref();

//编辑部门
const edit = async (id) => {
  formTitle.value='编辑部门';
  const result=await queryByIdApi(id);

  if (deptFormRef.value){
    deptFormRef.value.resetFields();
  }

  if(result.code){
    dialogFormVisible.value=true;
    dept.value=result.data;
  }else{
    ElMessage.error(result.msg);
  }
}

const delById = async (id) => {
  //弹出对话框
  ElMessageBox.confirm('确认删除部门吗？','提示',
  {    confirmButtonText: '确认',   cancelButtonText: '取消',type: 'warning',}
  ).then(async() => {
      const result=await deleteByIdApi(id);
      if(result.code){
        ElMessage.success('删除成功');
        search();
      }else{
        ElMessage.error(result.msg);
      }
  }).catch(() => {
      ElMessage.info("删除操作已取消");
  })
}


</script>

<template>
  <h1>部门管理</h1>
  <div class="container">
    <el-button type="primary" @click="addDept">+新增部门</el-button>
  </div>

  <div class="container">
    <el-table :data="deptList" border style="width: 100%">
      <el-table-column type="index" label="序号" width="100" align="center" />
      <el-table-column prop="name" label="部门名称" width="260" align="center" />
      <el-table-column prop="updateTime" label="最后操作时间" width="300" align="center" />
      <el-table-column  label="操作" align="center">
        <template #default="scope">
          <el-button type="primary" @click="edit(scope.row.id)"><el-icon><Edit /></el-icon>编辑</el-button>
          <el-button type="danger" @click="delById(scope.row.id)"><el-icon><Delete /></el-icon>删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>

  <!-- Dialog对话框 -->
  <el-dialog v-model="dialogFormVisible" :title="formTitle" width="500">
    <el-form :model="dept" :rules="rules" ref="deptFormRef">
      <el-form-item label="部门名称" label-width="80px" prop="name"> 
        <el-input v-model="dept.name"  />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取消</el-button>
        <el-button type="primary" @click="save"> 确定</el-button>
      </div>
    </template>
  </el-dialog>

</template>

<style scoped>
.container{
  margin: 10px,0px;
}
</style>

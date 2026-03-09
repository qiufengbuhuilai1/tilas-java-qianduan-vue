<script setup>
import {ref,watch ,onMounted} from 'vue';
import {queryPageApi,AddApi,queryInfoApi,updateApi,deleteByIdApi} from '@/api/clazz';
import {queryAllApi as queryAllMasterApi} from '@/api/emp';
import { ElMessage ,ElMessageBox} from 'element-plus';


//元数据
//职位列表数据
const subjects = ref([{ name: 'java', value: 1 },{ name: '前端', value: 2 },{ name: '大数据', value: 3 },{ name: 'python', value: 4 },{ name: 'GO', value: 5 },{ name: '嵌入式', value: 6 },{ name: '其他', value: 7 }]);
//班主任列表数据
const masterList = ref([]);


// 搜索表单数据
const searchClazz=ref({name: '',date: [],begin:'',end:''});

// 监听搜索条件变化，自动触发搜索
watch(()=>searchClazz.value.date,(newVal,oldVal)=>{
  if(newVal.length === 2){
    searchClazz.value.begin = newVal[0];
    searchClazz.value.end = newVal[1];
  }else{
    searchClazz.value.begin = '';
    searchClazz.value.end = '';
  }
})

//钩子函数
onMounted( ()=>{
  search();

  // 获取班主任列表数据
  getMasterList();
})

// 获取班主任列表数据
const getMasterList = async () => {
  const result = await queryAllMasterApi();
  if(result){
    masterList.value = result.data;
  }
}

// 搜索方法
const search = async () => {
  const result =await queryPageApi(searchClazz.value.name,searchClazz.value.begin,searchClazz.value.end,currentPage.value,pageSize.value);
  if(result){
    clazzList.value=result.data.rows;
    total.value=result.data.total; 
  }
}

// 清空方法
const clear = () => { searchClazz.value= {name: '',date: [],begin:'',end:''};search();}


// 数据列表
const clazzList = ref([]);

// 分页数据

const currentPage = ref(1)  // 当前页码
const pageSize = ref(10) // 每页条数
const background = ref(false) // 是否使用背景色
const total = ref(0) // 总条数

//每页展示条数改变时触发
const handleSizeChange = (val) => {
  search();
}
//页码改变时触发
const handleCurrentChange = (val) => {
  search();
}


//Dialog对话框
//新增/修改表单
const clazz = ref({
  name: '',
  room: '',
  beginDate: '',
  endDate: '',
  masterId: '',
  subject: '',
})

// 控制弹窗
const dialogVisible = ref(false)
const dialogTitle = ref('新增班级')


const addcalzz =()=>{
  dialogTitle.value = '新增班级';
  dialogVisible.value = true;
  clazz.value = {
    name: '',
    room: '',
    beginDate: '',
    endDate: '',
    masterId: '',
    subject: '',
  };
  //重置表单的校验规则--清除之前的校验状态
  if (clazzFormRef.value){
    clazzFormRef.value.resetFields();
  }
}


//表单引用
const clazzFormRef= ref();

//表单校验规则
// 表单校验规则
const rules = ref({
  name: [
    { required: true, message: '请输入班级名称', trigger: 'blur' },
    { min: 4, max: 30, message: '班级名称长度应在4到30个字符之间', trigger: 'blur' },
    { pattern: /^[\u4e00-\u9fa5a-zA-Z0-9]+$/, message: '班级名称非法', trigger: 'blur' }
  ],
  room: [
    { required: false }, // 选填，无需必填校验
    { min: 1, max: 20, message: '教室名称长度应在1到20个字符之间', trigger: 'blur' },
    { pattern: /^[\u4e00-\u9fa5a-zA-Z0-9]*$/, message: '教室名称只能包含汉字、数字、字母', trigger: 'blur' }
  ],
  beginDate: [
    { required: true, message: '请选择开课时间', trigger: 'blur' }
  ],
  endDate: [
    { required: true, message: '请选择结课时间', trigger: 'blur' }
  ],
  masterId: [
    { required: false }, // 班主任为选填，修改为非必填
  ],
  subject: [
    { required: true, message: '请选择学科', trigger: 'change' }
  ]
});

//保存/修改班级信息
const save = async ()=>{
  // 校验表单

  if (!clazzFormRef.value) return;
  clazzFormRef.value.validate(async (valid) => {//validate方法会触发表单的校验规则，参数valid表示校验结果，如果valid为true，表示表单校验通过；如果valid为false，表示表单校验失败。
    if (!valid) {
      ElMessage.error('输入信息有误');
    }
    else{
      let result;
      if(clazz.value.id){
        //修改班级
        result= await updateApi(clazz.value);
      }else{
        //新增班级
        result= await AddApi(clazz.value);
      }
      if(result.code){
        ElMessage.success('保存成功');
        dialogVisible.value=false;
        search();
      }else{
        ElMessage.error(result.message);
      }
    }
  });
}

//编辑员工
const edit = async (id)=>{
  const result=await queryInfoApi(id);
  if(result.code){
    dialogVisible.value=true;
    dialogTitle.value='修改班级';
    clazz.value=result.data;
  } 
}


const deleteById = async (id) => {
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
  <h1>班级管理</h1>

  <!--搜索栏-->
  <div class="container">

    <el-form :inline="true" :model="searchClazz" class="demo-form-inline">

      <el-form-item label="班级名称">
        <el-input v-model="searchClazz.name" placeholder="请输入班级名称"/>
      </el-form-item>
      


      <el-form-item label="结课时间">
        <el-date-picker
        v-model="searchClazz.date"
        type="daterange"
        range-separator="到"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="YYYY-MM-DD"
      />
      </el-form-item>

      <el-form-item>
        <el-button type="primary" @click="search">查询</el-button>
        <el-button type="info" @click="clear">清空</el-button>
      </el-form-item>
    </el-form>

  </div>

    <!--功能按钮-->
  <div class="container">
    <el-button type="primary" @click="addcalzz">+新增班级</el-button>
  </div>

    <!--数据表格-->
  <div class="container">
    <el-table :data="clazzList" border style="width: 100%"">
      <el-table-column type="index" label="序号" width="100" align="center" />
      <el-table-column prop="name" label="班级名称" width="120" align="center" />
      <el-table-column prop="room" label="班级教室" width="120" align="center" />
      <el-table-column prop="masterName" label="班主任" width="120" align="center" />
      <el-table-column prop="beginDate" label="开课时间" width="180" align="center" />
      <el-table-column prop="endDate" label="结课时间" width="180" align="center" />
      <el-table-column prop="status" label="班级状态" width="120" align="center" />
      <el-table-column prop="updateTime" label="最后操作时间" width="200" align="center" />
      <el-table-column  label="操作" align="center">
        <template #default="scope">
          <el-button type="primary" @click="edit(scope.row.id)"><el-icon><Edit /></el-icon>编辑</el-button>
          <el-button type="danger" @click="deleteById(scope.row.id)"><el-icon><Delete /></el-icon>删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>

  <!-- 分页 -->
  <div class="container">
    <el-pagination
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :page-sizes="[5, 10, 20, 30, 50,75,100]"
      :background="background"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
  </div>

    <!-- 新增/修改班级Dialog对话框 -->
   <!-- 新增/修改班级的对话框 -->
  <el-dialog v-model="dialogVisible" :title="dialogTitle">
      <el-form :model="clazz" label-width="80px" ref="clazzFormRef" :rules="rules">
        <!-- 基本信息 -->
        <!-- 第一行 -->
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="班级名称" prop="name">
              <el-input v-model="clazz.name" placeholder="请输入班级名称，2-20个字"></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 第二行 -->
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="班级教室" prop="room">
              <el-input v-model="clazz.room" placeholder="请输入班级教室"></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 第三行 -->
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="开课时间" prop="beginDate">
              <el-date-picker v-model="clazz.beginDate" type="date" style="width: 100%;" placeholder="选择日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD"></el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 第四行 -->
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="结课时间" prop="endDate">
              <el-date-picker v-model="clazz.endDate" type="date" style="width: 100%;" placeholder="选择日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD"></el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 第五行 -->
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="班主任" prop="masterId">
              <el-select v-model="clazz.masterId" placeholder="请选择班主任" style="width: 100%;">
                <el-option v-for="item in masterList" :key="item.id" :label="item.name" :value="item.id"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      
        <!-- 第六行 -->
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="学科" prop="subject">
              <el-select v-model="clazz.subject" placeholder="请选择学科" style="width: 100%;">
                <el-option v-for="item in subjects" :key="item.value" :label="item.name" :value="item.value"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <!-- 第七行  -->

      </el-form>
        <!-- 底部按钮 -->
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="save">保存</el-button>
        </span>
      </template>

  </el-dialog>

</template>

<style scoped>
.container{
  margin: 10px 0px;
}
</style>
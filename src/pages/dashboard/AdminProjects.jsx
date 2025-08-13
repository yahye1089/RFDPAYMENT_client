import React, { useState, useEffect } from 'react';
import {
  Card,
  Typography,
  Button,
  Input,
  Textarea,
  Select,
  Option,
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
  IconButton,
  Tooltip,
  Chip,
  Alert
} from '@material-tailwind/react';
import { 
  PencilIcon, 
  TrashIcon, 
  PlusIcon,
  ArrowDownIcon,
  XMarkIcon,
  PhotoIcon
} from '@heroicons/react/24/solid';
import axios from 'axios';

// Skeleton Loader Component
const TableSkeleton = () => {
  const rows = 5;
  const columns = 5;
  
  return (
    <div className="animate-pulse">
      <table className="w-full min-w-max table-auto">
        <thead>
          <tr>
            {[...Array(columns)].map((_, i) => (
              <th key={i} className="py-3 px-5 border-b border-blue-gray-100 bg-blue-gray-50">
                <div className="h-4 bg-gray-300 rounded w-3/4 mx-auto"></div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(rows)].map((_, i) => (
            <tr key={i}>
              {[...Array(columns)].map((_, j) => (
                <td key={j} className="py-3 px-5 border-b border-blue-gray-100">
                  <div className="h-4 bg-gray-200 rounded w-5/6 mx-auto"></div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const AdminProjects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showError, setShowError] = useState(false);
  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [currentProject, setCurrentProject] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewImage, setPreviewImage] = useState('');
  const [formErrors, setFormErrors] = useState({});

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    targetAmount: '',
    isActive: true,
    image: null
  });

  // Validate form
  const validateForm = () => {
    const errors = {};
    if (!formData.title.trim()) errors.title = 'Title is required';
    if (!formData.description.trim()) errors.description = 'Description is required';
    if (!formData.targetAmount || Number(formData.targetAmount) <= 0) {
      errors.targetAmount = 'Target amount must be greater than 0';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      setPreviewImage(URL.createObjectURL(file));
      setFormData({ ...formData, image: file });
    }
  };

  // Clear image selection
  const clearImage = () => {
    setSelectedImage(null);
    setPreviewImage('');
    setFormData({ ...formData, image: null });
  };

  // Fetch projects
  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError(null);
      setShowError(false);
      const response = await axios.get('http://localhost:5000/api/projects');
      setProjects(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch projects');
      setShowError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Create project
  const handleCreate = async () => {
    if (!validateForm()) return;

    try {
      setError(null);
      setShowError(false);
      
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('targetAmount', formData.targetAmount);
      formDataToSend.append('isActive', formData.isActive);
      if (formData.image) {
        formDataToSend.append('image', formData.image);
      }

      await axios.post('http://localhost:5000/api/projects', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      fetchProjects();
      setOpenCreate(false);
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create project');
      setShowError(true);
    }
  };

  // Edit project
  const handleEdit = async () => {
    if (!validateForm()) return;

    try {
      setError(null);
      setShowError(false);
      
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('targetAmount', formData.targetAmount);
      formDataToSend.append('isActive', formData.isActive);
      if (formData.image) {
        formDataToSend.append('image', formData.image);
      }

      await axios.put(`http://localhost:5000/api/projects/${currentProject._id}`, formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      fetchProjects();
      setOpenEdit(false);
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update project');
      setShowError(true);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      targetAmount: '',
      isActive: true,
      image: null
    });
    setSelectedImage(null);
    setPreviewImage('');
    setFormErrors({});
  };

  // Delete project
  const handleDelete = async () => {
    try {
      setError(null);
      setShowError(false);
      await axios.delete(`http://localhost:5000/api/projects/${currentProject._id}`);
      fetchProjects();
      setOpenDelete(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete project');
      setShowError(true);
    }
  };

  // Sort projects
  const sortedProjects = [...projects].sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? -1 : 1;
    }
    if (a[sortConfig.key] > b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? 1 : -1;
    }
    return 0;
  });

  // Filter projects by search term
  const filteredProjects = sortedProjects.filter(project =>
    project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Request sort
  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Open edit modal
  const openEditModal = (project) => {
    setCurrentProject(project);
    setFormData({
      title: project.title,
      description: project.description,
      targetAmount: project.targetAmount,
      isActive: project.isActive,
      image: null
    });
    setPreviewImage(project.image || '');
    setOpenEdit(true);
  };

  // Open delete modal
  const openDeleteModal = (project) => {
    setCurrentProject(project);
    setOpenDelete(true);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Error Alert */}
      {showError && (
        <Alert
          color="red"
          className="mb-4"
          open={showError}
          onClose={() => setShowError(false)}
          animate={{
            mount: { y: 0 },
            unmount: { y: 100 },
          }}
          icon={<XMarkIcon className="h-6 w-6" />}
          action={
            <IconButton
              variant="text"
              color="white"
              size="sm"
              onClick={() => setShowError(false)}
            >
              <XMarkIcon className="h-5 w-5" />
            </IconButton>
          }
        >
          {error}
        </Alert>
      )}

      <Card className="p-6 mb-6">
        <div className="flex justify-between items-center mb-6">
          <Typography variant="h4" color="blue-gray">
            Project Management
          </Typography>
          <Button 
            className="flex items-center gap-2" 
            onClick={() => setOpenCreate(true)}
          >
            <PlusIcon className="h-5 w-5" /> Add Project
          </Button>
        </div>

        {/* Search and filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-grow">
            <Input
              label="Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Projects table */}
        <div className="overflow-x-auto">
          {loading ? (
            <TableSkeleton />
          ) : (
            <table className="w-full min-w-max table-auto">
              <thead>
                <tr>
                      <th className="py-3 px-5 border-b border-blue-gray-100 bg-blue-gray-50">
                    Image
                  </th>
                  <th 
                    className="cursor-pointer py-3 px-5 border-b border-blue-gray-100 bg-blue-gray-50"
                    onClick={() => requestSort('title')}
                  >
                    <div className="flex items-center justify-between">
                      Title
                      <ArrowDownIcon className="h-4 w-4" />
                    </div>
                  </th>
                  <th className="py-3 px-5 border-b border-blue-gray-100 bg-blue-gray-50">
                    Description
                  </th>
                  <th 
                    className="cursor-pointer py-3 px-5 border-b border-blue-gray-100 bg-blue-gray-50"
                    onClick={() => requestSort('targetAmount')}
                  >
                    <div className="flex items-center justify-between">
                      Target Amount
                      <ArrowDownIcon className="h-4 w-4" />
                    </div>
                  </th>
                  <th className="py-3 px-5 border-b border-blue-gray-100 bg-blue-gray-50">
                    Status
                  </th>
                  <th className="py-3 px-5 border-b border-blue-gray-100 bg-blue-gray-50">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredProjects.length > 0 ? (
                  filteredProjects.map((project) => (
                    <tr key={project._id}>
                      <td className="py-3 px-5 border-b border-blue-gray-100">
  <img
    src={`http://localhost:5000${project.image}`}
    alt="project"
    className="w-20 h-10 object-cover rounded-md"
  />
</td>


                      <td className="py-3 px-5 border-b border-blue-gray-100">
                        {project.title}
                      </td>
                      <td className="py-3 px-5 border-b border-blue-gray-100">
                        <Typography variant="small" className="line-clamp-2">
                          {project.description}
                        </Typography>
                      </td>
                      <td className="py-3 px-5 border-b border-blue-gray-100">
                        ${project.targetAmount.toLocaleString()}
                      </td>
                      <td className="py-3 px-5 border-b border-blue-gray-100">
                        <Chip
                          color={project.isActive ? 'green' : 'red'}
                          value={project.isActive ? 'Active' : 'Inactive'}
                          className="w-fit"
                        />
                      </td>
                      <td className="py-3 px-5 border-b border-blue-gray-100">
                        <div className="flex gap-2">
                          <Tooltip content="Edit">
                            <IconButton
                              variant="text"
                              color="blue-gray"
                              onClick={() => openEditModal(project)}
                            >
                              <PencilIcon className="h-4 w-4" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip content="Delete">
                            <IconButton
                              variant="text"
                              color="red"
                              onClick={() => openDeleteModal(project)}
                            >
                              <TrashIcon className="h-4 w-4" />
                            </IconButton>
                          </Tooltip>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-gray-500">
                      No projects found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Create Project Modal */}
      <Dialog open={openCreate} handler={() => setOpenCreate(!openCreate)}>
        <DialogHeader>Create New Project</DialogHeader>
        <DialogBody divider>
          <div className="space-y-4">
            {/* Image Upload */}
            <div className="space-y-2">
              <Typography variant="small" color="blue-gray">
                Project Image
              </Typography>
              {previewImage ? (
                <div className="relative">
                  <img 
                    src={previewImage} 
                    alt="Project preview" 
                    className="h-40 w-full object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={clearImage}
                    className="absolute top-2 right-2 bg-white rounded-full p-1 shadow-md"
                  >
                    <XMarkIcon className="h-5 w-5 text-red-500" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <PhotoIcon className="h-10 w-10 text-gray-400 mb-2" />
                    <Typography variant="small" color="gray">
                      Click to upload an image
                    </Typography>
                  </div>
                  <input 
                    type="file" 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                </label>
              )}
            </div>

            <div>
              <Input
                label="Title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                error={!!formErrors.title}
              />
              {formErrors.title && (
                <Typography variant="small" color="red" className="mt-1">
                  {formErrors.title}
                </Typography>
              )}
            </div>

            <div>
              <Textarea
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                error={!!formErrors.description}
              />
              {formErrors.description && (
                <Typography variant="small" color="red" className="mt-1">
                  {formErrors.description}
                </Typography>
              )}
            </div>

            <div>
              <Input
                label="Target Amount"
                name="targetAmount"
                type="number"
                value={formData.targetAmount}
                onChange={handleInputChange}
                error={!!formErrors.targetAmount}
              />
              {formErrors.targetAmount && (
                <Typography variant="small" color="red" className="mt-1">
                  {formErrors.targetAmount}
                </Typography>
              )}
            </div>

            <Select
              label="Status"
              name="isActive"
              value={formData.isActive ? 'active' : 'inactive'}
              onChange={(value) => setFormData({...formData, isActive: value === 'active'})}
            >
              <Option value="active">Active</Option>
              <Option value="inactive">Inactive</Option>
            </Select>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button
            variant="text"
            color="red"
            onClick={() => {
              setOpenCreate(false);
              resetForm();
            }}
            className="mr-1"
          >
            Cancel
          </Button>
          <Button variant="gradient" color="green" onClick={handleCreate}>
            Create
          </Button>
        </DialogFooter>
      </Dialog>

      {/* Edit Project Modal */}
      <Dialog open={openEdit} handler={() => setOpenEdit(!openEdit)}>
        <DialogHeader>Edit Project</DialogHeader>
        <DialogBody divider>
          <div className="space-y-4">
            {/* Image Upload */}
            <div className="space-y-2">
              <Typography variant="small" color="blue-gray">
                Project Image
              </Typography>
              {previewImage ? (
                <div className="relative">
                  <img 
                    src={previewImage.startsWith('blob:') ? previewImage : `http://localhost:5000${previewImage}`}
                    alt="Project preview" 
                    className="h-40 w-full object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={clearImage}
                    className="absolute top-2 right-2 bg-white rounded-full p-1 shadow-md"
                  >
                    <XMarkIcon className="h-5 w-5 text-red-500" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <PhotoIcon className="h-10 w-10 text-gray-400 mb-2" />
                    <Typography variant="small" color="gray">
                      Click to upload an image
                    </Typography>
                  </div>
                  <input 
                    type="file" 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                </label>
              )}
            </div>

            <div>
              <Input
                label="Title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                error={!!formErrors.title}
              />
              {formErrors.title && (
                <Typography variant="small" color="red" className="mt-1">
                  {formErrors.title}
                </Typography>
              )}
            </div>

            <div>
              <Textarea
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                error={!!formErrors.description}
              />
              {formErrors.description && (
                <Typography variant="small" color="red" className="mt-1">
                  {formErrors.description}
                </Typography>
              )}
            </div>

            <div>
              <Input
                label="Target Amount"
                name="targetAmount"
                type="number"
                value={formData.targetAmount}
                onChange={handleInputChange}
                error={!!formErrors.targetAmount}
              />
              {formErrors.targetAmount && (
                <Typography variant="small" color="red" className="mt-1">
                  {formErrors.targetAmount}
                </Typography>
              )}
            </div>

            <Select
              label="Status"
              name="isActive"
              value={formData.isActive ? 'active' : 'inactive'}
              onChange={(value) => setFormData({...formData, isActive: value === 'active'})}
            >
              <Option value="active">Active</Option>
              <Option value="inactive">Inactive</Option>
            </Select>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button
            variant="text"
            color="red"
            onClick={() => {
              setOpenEdit(false);
              resetForm();
            }}
            className="mr-1"
          >
            Cancel
          </Button>
          <Button variant="gradient" color="green" onClick={handleEdit}>
            Save Changes
          </Button>
        </DialogFooter>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={openDelete} handler={() => setOpenDelete(!openDelete)}>
        <DialogHeader>Delete Project</DialogHeader>
        <DialogBody>
          Are you sure you want to delete the project "{currentProject?.title}"? This action cannot be undone.
        </DialogBody>
        <DialogFooter>
          <Button
            variant="text"
            color="blue-gray"
            onClick={() => setOpenDelete(false)}
            className="mr-1"
          >
            Cancel
          </Button>
          <Button variant="gradient" color="red" onClick={handleDelete}>
            Delete
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
};

export default AdminProjects;
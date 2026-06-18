import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, Trash2, Edit2, ArrowLeft } from "lucide-react";
import { StatusCodes } from "http-status-codes";

const CreatePermcategory = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);

  // Edit page state
  const [editingCategory, setEditingCategory] = useState(null);
  const [editName, setEditName] = useState("");
  const [updating, setUpdating] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get(
        `${import.meta.env.VITE_FRONTENDHOST}/permcategory_api/all_no_prm`,
        {
          headers: {
            GET_GALLPERMCATEGORY_API:
              import.meta.env.VITE_GET_GALLPERMCATEGORY_API ||
              import.meta.env.VITE_GET_GALLPERMCATEGORY_API,
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (res.status === StatusCodes.OK) {
        const dataList = Array.isArray(res.data)
          ? res.data
          : res.data.permissionCategories || [];
        setCategories(dataList);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
      toast.error("Failed to load permission categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Category name is required.");
      return;
    }
    setCreating(true);
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.post(
        `${import.meta.env.VITE_FRONTENDHOST}/permcategory_api/create`,
        { name },
        {
          headers: {
            GET_CRPERMCATEGORY_API: import.meta.env.VITE_GET_CRPERMCATEGORY_API,
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (res.status === StatusCodes.CREATED || res.status === StatusCodes.OK) {
        toast.success(`${name} Permission category created successfully.`);
        setName("");
        fetchCategories(); // Refresh the list
      }
    } catch (error) {
      console.error("Error creating category:", error);
      toast.error(
        error.response?.data?.Message_en ||
          error.response?.data?.message ||
          "Failed to create category.",
      );
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id, catName) => {
    toast(`Are you sure you want to delete "${catName}"?`, {
      action: {
        label: "Delete",
        onClick: async () => {
          try {
            const token = sessionStorage.getItem("token");
            const res = await axios.delete(
              `${import.meta.env.VITE_FRONTENDHOST}/permcategory_api/delete/${id}`,
              {
                headers: {
                  GET_DLTPERMCATEGORY_API: import.meta.env
                    .VITE_GET_DLTPERMCATEGORY_API || import.meta.env.VITE_GET_CRPERMCATEGORY_API,
                  Authorization: `Bearer ${token}`,
                },
              },
            );
            if (res.status === StatusCodes.OK) {
              toast.success(`Category ${catName} deleted successfully.`);
              fetchCategories();
            }
          } catch (error) {
            console.error("Error deleting category:", error);
            toast.error(
              error.response?.data?.Message_en ||
                error.response?.data?.message ||
                "Failed to delete category.",
            );
          }
        },
      },
      cancel: {
        label: "Cancel",
      },
    });
  };

  const handleEditClick = (cat) => {
    setEditingCategory(cat);
    setEditName(cat.name);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editName.trim()) {
      toast.error("Category name cannot be empty.");
      return;
    }
    setUpdating(true);
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.put(
        `${import.meta.env.VITE_FRONTENDHOST}/permcategory_api/update/${editingCategory._id}`,
        { name: editName },
        {
          headers: {
            GET_UPDPERMCATEGORY_API: import.meta.env
              .VITE_GET_UPDPERMCATEGORY_API,

            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (res.status === StatusCodes.OK) {
        toast.success("Category updated successfully.");
        setEditingCategory(null);
        fetchCategories();
      }
    } catch (error) {
      console.error("Error updating category:", error);
      toast.error(
        error.response?.data?.Message_en ||
          error.response?.data?.message ||
          "Failed to update category.",
      );
    } finally {
      setUpdating(false);
    }
  };

  if (editingCategory) {
    return (
      <div className="p-6 h-full flex flex-col gap-6 w-full max-w-4xl mx-auto">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            onClick={() => setEditingCategory(null)}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Categories
          </Button>
        </div>
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Edit Permission Category</CardTitle>
            <CardDescription>
              Update the details for the permission category.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdate} className="space-y-6 max-w-md">
              <div className="space-y-2">
                <label
                  htmlFor="editName"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Category Name
                </label>
                <Input
                  id="editName"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  disabled={updating}
                  autoFocus
                />
              </div>
              <div className="flex gap-4">
                <Button type="submit" disabled={updating}>
                  {updating && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {updating ? "Saving..." : "Save Changes"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setEditingCategory(null)}
                  disabled={updating}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 h-full flex flex-col gap-6 w-full max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Permission Categories
        </h1>
        <p className="text-muted-foreground mt-2">
          Manage and create permission categories to organize access controls.
        </p>
      </div>

      <Tabs defaultValue="view" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:w-[400px]">
          <TabsTrigger value="view">View Categories</TabsTrigger>
          <TabsTrigger value="create">Create New</TabsTrigger>
        </TabsList>

        <TabsContent value="view" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Existing Categories</CardTitle>
              <div className="flex w-full justify-between">
                <CardDescription>
                  A list of all permission categories currently in the system.
                </CardDescription>
                <h2 className="text-xl text-slate-500">
                  Total Permission Categories:{" "}
                  <span className="font-bold text-slate-950/80">
                    {categories.length}
                  </span>
                </h2>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-10">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : categories.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground">
                  No permission categories found.
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Category Name</TableHead>
                        <TableHead>Created At</TableHead>
                        <TableHead>Created By</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {categories.map((cat) => (
                        <TableRow key={cat._id}>
                          <TableCell className="font-medium">
                            {cat.name}
                          </TableCell>
                          <TableCell>
                            {cat.createdAt
                              ? new Date(cat.createdAt).toLocaleDateString()
                              : "-"}
                          </TableCell>
                          <TableCell>
                            {cat.createdBy?.fullname || cat.createdBy || "-"}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-slate-600 hover:text-slate-700 hover:bg-slate-300 cursor-pointer"
                                onClick={() => handleEditClick(cat)}
                              >
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => handleDelete(cat._id, cat.name)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="create" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Create Category</CardTitle>
              <CardDescription>
                Add a new grouping category for permissions.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreate} className="space-y-4 max-w-md">
                <div className="space-y-2">
                  <label
                    htmlFor="name"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Category Name
                  </label>
                  <Input
                    id="name"
                    placeholder="Enter category name..."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={creating}
                  />
                </div>
                <Button
                  type="submit"
                  disabled={creating}
                  className="w-full sm:w-auto"
                >
                  {creating && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {creating ? "Creating..." : "Create Category"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CreatePermcategory;

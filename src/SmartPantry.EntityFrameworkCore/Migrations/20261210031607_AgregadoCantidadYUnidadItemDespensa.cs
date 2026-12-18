using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartPantry.Migrations
{
    /// <inheritdoc />
    public partial class AgregadoCantidadYUnidadItemDespensa : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<float>(
                name: "Cantidad",
                table: "AppItemDespensas",
                type: "real",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Unidad",
                table: "AppItemDespensas",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Cantidad",
                table: "AppItemDespensas");

            migrationBuilder.DropColumn(
                name: "Unidad",
                table: "AppItemDespensas");
        }
    }
}

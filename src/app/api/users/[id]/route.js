export async function GET(request, { params }) {
  try {
    // Await params as it's a Promise in Next.js 13+
    const { id } = await params;

    // Validate ID
    if (!id || isNaN(Number(id))) {
      return Response.json(
        {
          success: false,
          error: 'Invalid user ID provided',
        },
        { status: 400 }
      );
    }

    const response = await fetch(`https://jsonplaceholder.typicode.com/users/${id}`);

    if (!response.ok) {
      if (response.status === 404) {
        return Response.json(
          {
            success: false,
            error: `User with ID ${id} not found`,
          },
          { status: 404 }
        );
      }
      throw new Error(`API responded with status ${response.status}`);
    }

    const user = await response.json();

    return Response.json({
      success: true,
      data: user,
    });
  } catch (error) {
    return Response.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}

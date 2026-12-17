import java.io.*;

public class Brute {
    static int solve(String haystack, String needle) {
        for (int i = 0; i + needle.length() <= haystack.length(); i++)
            if (haystack.startsWith(needle, i)) return i;
        return -1;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            out.append(solve(f[0], f[1])).append('\n');
        }
        System.out.print(out);
    }
}

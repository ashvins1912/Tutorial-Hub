import java.io.*;

public class Optimal {
    static String solve(String num1, String num2) {
        int m = num1.length(), n = num2.length();
        int[] cells = new int[m + n];
        for (int i = m - 1; i >= 0; i--)
            for (int j = n - 1; j >= 0; j--) {
                int product = (num1.charAt(i) - '0') * (num2.charAt(j) - '0');
                int total = product + cells[i + j + 1];
                cells[i + j + 1] = total % 10;
                cells[i + j] += total / 10;
            }
        StringBuilder sb = new StringBuilder();
        for (int d : cells) sb.append(d);
        String s = sb.toString().replaceFirst("^0+", "");
        return s.isEmpty() ? "0" : s;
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
